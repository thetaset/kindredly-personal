import ExternalDataService from '@/services/external_data.service';
import ContentLookupService from '@/services/content_lookup.service';
import ContentSourceService from '@/services/content_source.service';
import {Routes} from '@interfaces/routes.interface';
import {Router} from 'express';
import {ApiReq} from '@/types/api-types';
import {authenticateJWT, errorHelper} from '../utils/auth_utils';
import {RequestContext} from '@/base/request_context';
import {outboundFetchCounter} from '@/services/outbound_fetch_counter';
import {resolveShortLink} from '@/utils/short_link';
import {callCheckedService} from '@/services/app_service.service';
import {findWork} from '@/services/work_lookup.service';
import {config} from '@/config';
import {HttpException} from '@/exceptions/HttpException';
import {builtInClassifierVersion, bundledClassifierActive} from '@/utils/classifier_version_hash';
// Type only: services/_internal is withheld from Kindredly Personal, so the class is required lazily.
import type {ClassifierVersionService} from '@/services/_internal/classifier_version.service';
import type {ClassifierTextModelService} from '@/services/_internal/classifier_text_model.service';

/**
 * The proxy's `type` as one string. A repeated `?type=` arrives as an array, which would skip
 * every per-type check (SEC-3); anything but a non-empty string counts as the default, `image`.
 */
export function proxyType(raw: unknown): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === 'string' && value ? value : 'image';
}

class ExternalDataRoute implements Routes {
  public router = Router();

  private externalDataService = new ExternalDataService();
  private contentLookupService = new ContentLookupService();
  private contentSourceService = new ContentSourceService();

  constructor() {
    console.info(`Initializing routes ${this.constructor.name}`);

    this.initializeRoutes();
  }

  /**
   * The saved classifier versions, or null on a self-hosted server: it has no admin console to
   * save or activate one, so its apps use the bundled version (CLS-4).
   */
  private get classifierVersions(): ClassifierVersionService | null {
    if (config.privateServer) return null;
    // personal-optional: guarded, never reached on a self-hosted server
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('../services/_internal/classifier_version.service').ClassifierVersionService.instance;
  }

  /** Where the apps' text model reports go (HAT-1436), or null on a self-hosted server, which has no admins to read them. */
  private get classifierTextModels(): ClassifierTextModelService | null {
    if (config.privateServer) return null;
    // personal-optional: guarded, never reached on a self-hosted server
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('../services/_internal/classifier_text_model.service').ClassifierTextModelService.instance;
  }

  private initializeRoutes() {
    // Deprecated compatibility route. Prefer /data/contentInfo with includeMetadata.
    this.router.post(
      '/data/meta',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/data/meta'>, res) => {
        const url = req.body.url;
        const results = await this.externalDataService.fetchMetadataTaskRunner(url);
        const result = {
          success: true,
          results: results,
        };
        res.json(result);
      }),
    );

    // Distribution endpoint for the active learned-classifier artifact. Clients
    // cache by `version` and re-download when it changes. Intentionally available
    // to any authenticated user: every client runs the model locally for on-device
    // classification (the weights are not sensitive — they are derived, shippable
    // model parameters, not training data).
    this.router.post(
      '/data/learnedClassifierModel/getActive',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/data/learnedClassifierModel/getActive'>, res) => {
        const model = await this.externalDataService.getActiveLearnedClassifierModel(req.body?.kind);
        res.json({success: true, results: {model: model || null}});
      }),
    );

    // The active classifier version (CLS-4). An app asks when it classifies a page and its copy is
    // over 6 hours old, and downloads the version with /data/classifier/get only when the id has
    // changed. Any signed-in user: every app runs the classifier itself, and a version holds rules
    // and example sentences, not anyone's data.
    this.router.post(
      '/data/classifier/active',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/data/classifier/active'>, res) => {
        // A server with no versions of its own has activated nothing: apps keep the version they ship.
        const state = (await this.classifierVersions?.getActiveState()) ?? {
          active: bundledClassifierActive(),
          activated: false,
        };
        // Which text model read the app's pages (HAT-1436), once a day. It never fails the check.
        if (req.body?.textModel !== undefined) {
          await this.classifierTextModels
            ?.record(RequestContext.instance(req), req.body.textModel)
            .catch((e) => console.error('classifier text model report failed', e));
        }
        res.json({success: true, results: state});
      }),
    );

    // One classifier version by id: a saved one, 'v1', or the one this build ships. Anything else is a 404.
    this.router.post(
      '/data/classifier/get',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/data/classifier/get'>, res) => {
        const id = req.body?.id;
        const service = this.classifierVersions;
        const builtIn = builtInClassifierVersion(id);
        if (!service && !builtIn) throw new HttpException(404, 'No such classifier version');
        const version = service ? await service.getVersion(id) : builtIn;
        res.json({success: true, results: {version}});
      }),
    );

    // Distribution endpoint for the curated site-classification override list. Clients
    // cache by `version` and re-download when it changes. Available to any authenticated
    // user (the list is non-sensitive corrective classification rules, not user data).
    this.router.post(
      '/data/siteOverrides/getActive',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (_req: ApiReq<'/data/siteOverrides/getActive'>, res) => {
        const overrides = this.externalDataService.getActiveSiteOverrides();
        res.json({success: true, results: {overrides: overrides || null}});
      }),
    );

    // Deprecated compatibility route. Prefer /data/contentInfo with includeResourceInfo.
    this.router.post(
      '/data/resourceInfo',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/data/resourceInfo'>, res) => {
        const data = req.body;
        const results = await this.externalDataService.getResourceInfo(data);
        const result = {
          success: true,
          results: results,
        };
        res.json(result);
      }),
    );

    // Deprecated compatibility route. Prefer /data/contentInfo with includeClassification.
    this.router.post(
      '/data/classifyContentType',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/data/classifyContentType'>, res) => {
        const info = req.body.info;
        console.log('Content classification request:', info);
        const results = await this.externalDataService.runContentClassificationTaskRunner(
          RequestContext.instance(req),
          info,
        );
        const result = {
          success: true,
          results: results,
        };
        res.json(result);
      }),
    );

    this.router.post(
      '/data/contentInfo',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/data/contentInfo'>, res) => {
        const results = await this.contentLookupService.lookup(RequestContext.instance(req), req.body);
        res.json({
          success: true,
          results,
        });
      }),
    );

    // Resolve a podcast's RSS feed from an Apple Podcasts show id (or name).
    // Deliberately available to any signed-in user, unlike the admin-only
    // content-source connectors: a saved podcasts.apple.com link declares no
    // feed in its <head>, so without this there is no way to repair one.
    this.router.post(
      '/data/podcastFeedLookup',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/data/podcastFeedLookup'>, res) => {
        const results = await this.contentSourceService.lookupPodcastFeed(req.body);
        res.json({success: true, results});
      }),
    );

    // Where a short link leads, so an item saved from one is stored as the post's own address
    // (SMB-4). Each hop goes through the same SSRF guard as every other fetch here.
    this.router.post(
      '/data/resolveShortLink',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/data/resolveShortLink'>, res) => {
        const url = typeof req.body?.url === 'string' ? req.body.url.slice(0, 2048) : '';
        const resolved = await resolveShortLink(url).catch(() => null);
        res.json({success: true, results: {url: resolved}});
      }),
    );

    // A call an app makes to a checked outside service, such as weather (HAT-629). The service
    // checks the address against the list itself; nothing here trusts the host's check.
    this.router.post(
      '/data/appService',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/data/appService'>, res) => {
        const results = await callCheckedService(req.body?.url);
        res.json({success: true, results});
      }),
    );

    // A book, film, series, album or song by name, for Kinbot's addWork (HAT-794). Reads only
    // Wikipedia, Wikidata and Open Library; a url is used only when it is one of theirs.
    this.router.post(
      '/data/findWork',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/data/findWork'>, res) => {
        const body = req.body || {};
        const results = await findWork({
          query: typeof body.query === 'string' ? body.query : undefined,
          kind: body.kind,
          by: typeof body.by === 'string' ? body.by : undefined,
          year: typeof body.year === 'number' ? body.year : undefined,
          workId: typeof body.workId === 'string' ? body.workId.slice(0, 40) : undefined,
          url: typeof body.url === 'string' ? body.url.slice(0, 2048) : undefined,
        });
        res.json({success: true, results});
      }),
    );

    this.router.get(
      '/userdata/proxy',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req, res, next) => {
        const url = req.query.url;

        const type = proxyType(req.query.type);

        await this.externalDataService.fetchAndStreamData(url, res, type);
      }),
    );

    this.router.post(
      '/userdata/proxyr',
      authenticateJWT,
      outboundFetchCounter,
      errorHelper(async (req: ApiReq<'/userdata/proxyr'>, res, next) => {
        const url = req.body.url;

        const type = proxyType(req.body.type);

        await this.externalDataService.fetchAndStreamData(url, res, type);
      }),
    );
  }
}

export default ExternalDataRoute;
