import {RequestContext} from '@/base/request_context';
import UserFileService from '@/services/user_file.service';
import {streamToBase64} from '@/utils/binary_utils';
import {awaitWritableDrain} from '@/utils/stream_utils';
import {isServableImageName} from '@/utils/public_image_name';
import {publicContentKind, publicContentType} from '@/utils/public_content_key';
import {refuseOrRecord} from '@/utils/access_enforcement';
import {setStoredFileHeaders} from '@/utils/stored_file_headers';
import {Routes} from '@interfaces/routes.interface';
import express, {Router} from 'express';
import {ApiReq} from '@/types/api-types';
import {FileUploadRequest} from 'tset-sharedlib/shared.types';
import {authenticateJWT, errorHelper, getTargetUserId} from '../utils/auth_utils';
import {v4 as uuidv4} from 'uuid';

import {container} from '@/inversify.config';
import ItemService from '@/services/item.service';

class UserFileDataRoute implements Routes {
  public router = Router();

  private userFileService = container.resolve(UserFileService);
  private itemService = new ItemService();

  constructor() {
    console.info(`Initializing routes ${this.constructor.name}`);

    this.initializeRoutes();
  }

  private initializeRoutes() {
    const streamToBuffer = async (stream: NodeJS.ReadableStream): Promise<Buffer> => {
      const chunks: Buffer[] = [];
      return await new Promise<Buffer>((resolve, reject) => {
        stream.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        stream.on('end', () => resolve(Buffer.concat(chunks)));
        stream.on('error', reject);
      });
    };

    // NO AUTH: profile pictures and pictures in posts from before post files were encrypted, and
    // nothing else in user storage (SEC-5, utils/public_content_key.ts).
    this.router.get(
      '/content/:refType/:refId/:filename',
      errorHelper(async (req, res, next) => {
        try {
          const {filename, refType, refId} = req.params;

          const kind = publicContentKind(refType, refId, filename);
          const hasRecord =
            kind === 'postPicture' && !!(await this.userFileService.findFileRecordByRef(refId, refType, filename));
          if (!kind || hasRecord) {
            const refuse = refuseOrRecord('USERFILE_ACCESS_ENFORCEMENT', {
              req,
              route: '/content/',
              reason: hasRecord ? 'content_user_file' : 'content_not_picture',
              detail: {feature: String(refType).slice(0, 16)},
            });
            if (refuse) {
              res.sendStatus(404);
              return;
            }
          }

          const s = await this.userFileService.fileAccessProvider.getUserDataStream(refType, refId, filename);
          s.on('error', function (e) {
            next();
          });
          // An SVG picture opened on its own must not run as a page on this origin; in <img> it shows
          // as before.
          setStoredFileHeaders(res, null);
          const contentType = publicContentType(filename);
          if (contentType) {
            res.set('Content-Type', contentType);
          }
          res.set('Cache-Control', 'public, max-age=31557600');
          s.pipe(res);
        } catch (error) {
          console.error('Error unable to get image', error);
        }
      }),
    );

    // NO AUTH
    // SCH-UNKNOWN
    // Public image access for unencrypted images
    this.router.get(
      '/image/get/:filename',
      errorHelper(async (req, res, next) => {
        if (!isServableImageName(req.params.filename)) {
          res.sendStatus(404);
          return;
        }
        try {
          const s = await this.userFileService.fileAccessProvider.getImageStream(req.params.filename);
          s.on('error', function (e) {
            next();
          });
          setStoredFileHeaders(res, null);
          res.set('Content-Type', 'image/jpeg');
          // Mutable images are overwritten in place — curated banners (banner-*) on
          // regenerate, and published item images ({pubId}_banner) on replace/enhance —
          // so they use a short revalidating cache; everything else is immutable. Admin
          // edit surfaces also cache-bust with ?v= for immediate freshness.
          const fn = req.params.filename;
          const isMutable = fn.startsWith('banner-') || fn.endsWith('_banner');
          res.set('Cache-Control', isMutable ? 'public, max-age=3600, must-revalidate' : 'public, max-age=31557600');
          s.pipe(res);
        } catch (error) {
          console.error('Error unable to get image', error);
        }
      }),
    );

    // SCH-OK
    this.router.get(
      '/userfile/get/:id',
      authenticateJWT,
      errorHelper(async (req, res, next) => {
        try {
          const {userFile, stream} = await this.userFileService.getUserFileStreamById(
            RequestContext.instance(req),
            req.params.id,
            req.query.previewId,
          );
          stream.on('error', function (e) {
            console.log('ERROR:', e);
            next();
          });

          // A type from a fixed list, anything else as a download (SEC-30).
          setStoredFileHeaders(res, userFile.fileType);
          stream.pipe(res);
        } catch (error) {
          console.error('Error unable to get image', error);
          throw error;
        }
      }),
    );

    this.router.post(
      '/userfile/getById',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/userfile/getById'>, res, next) => {
        try {
          const {userFile, stream, requestedPreviewId, resolvedPreviewId} =
            await this.userFileService.getUserFileStreamById(
              RequestContext.instance(req),
              req.body.fileId,
              req.body.previewId,
            );

          const fileDataBase64 = await streamToBase64(stream);

          const result = {
            success: true,
            results: {
              userFile,
              fileDataBase64,
              // Which bytes these are: the preview asked for, or null for the original.
              requestedPreviewId,
              resolvedPreviewId,
            },
          };

          res.json(result);
        } catch (error) {
          console.error('Error unable to get image', error);
          throw error;
        }
      }),
    );

    // SCH-OK
    // Metadata-only fetch for binary ciphertext downloads.
    this.router.post(
      '/userfile/getMetaById',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/userfile/getMetaById'>, res) => {
        const userFile = await this.userFileService.getUserFileMetaById(
          RequestContext.instance(req),
          req.body.fileId,
          req.body.previewId,
        );

        res.json({
          success: true,
          results: {userFile},
        });
      }),
    );

    this.router.post(
      '/userfile/updateEncInfo',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/userfile/updateEncInfo'>, res) => {
        await this.userFileService.updateUserFileEncInfo(
          RequestContext.instance(req),
          req.body.fileId,
          req.body.encInfo,
        );
        res.json({success: true, results: {success: true}});
      }),
    );

    // SCH-OK
    // Safe delete: detaches from editable items first, then deletes file bytes only if unreferenced.
    this.router.post(
      '/userfile/remove',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/userfile/remove'>, res) => {
        const fileId = (req.body as any)?.fileId;
        const results = await this.itemService.removeUserFileById(RequestContext.instance(req), fileId);
        res.json({success: true, results});
      }),
    );

    // SCH-OK
    // Scans for unused (unreferenced) user files and optionally deletes them.
    this.router.post(
      '/userfile/cleanupUnused',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/userfile/cleanupUnused'>, res) => {
        const results = await this.itemService.cleanupUnusedUserFiles(RequestContext.instance(req), req.body);
        res.json({success: true, results});
      }),
    );

    // SCH-OK
    // Streams raw ciphertext bytes (Content-Type always octet-stream).
    this.router.get(
      '/userfile/getCiphertext/:id',
      authenticateJWT,
      errorHelper(async (req, res, next) => {
        try {
          const {userFile, stream, resolvedPreviewId} = await this.userFileService.getUserFileStreamById(
            RequestContext.instance(req),
            req.params.id,
            req.query.previewId,
          );

          stream.on('error', function (e) {
            next(e);
          });

          setStoredFileHeaders(res, null);
          res.set('Content-Type', 'application/octet-stream');
          res.set('X-UserFile-Encrypted', userFile.encInfo ? 'true' : 'false');
          // "original" when the bytes are the file itself (no preview asked for, or none stored).
          // Exposed through CORS in app.ts; a browser cannot read it otherwise.
          res.set('X-UserFile-Resolved-Preview-Id', resolvedPreviewId ?? 'original');
          stream.pipe(res);
        } catch (error) {
          console.error('Error unable to get user file ciphertext', error);
          throw error;
        }
      }),
    );

    // SCH-OK
    // Streams metadata + ciphertext in a single response using multipart/mixed.
    // Part 1: application/json (userFile)
    // Part 2: application/octet-stream (ciphertext bytes)
    this.router.get(
      '/userfile/getWithMeta/:id',
      authenticateJWT,
      errorHelper(async (req, res, next) => {
        try {
          const {userFile, stream, requestedPreviewId, resolvedPreviewId} =
            await this.userFileService.getUserFileStreamById(
              RequestContext.instance(req),
              req.params.id,
              req.query.previewId,
            );

          stream.on('error', function (e) {
            next(e);
          });

          const boundary = `userfile_${uuidv4()}`;
          setStoredFileHeaders(res, null);
          res.set('Content-Type', `multipart/mixed; boundary=${boundary}`);

          // Part 1: JSON metadata
          res.write(`--${boundary}\r\n`);
          res.write(`Content-Type: application/json; charset=utf-8\r\n\r\n`);
          res.write(JSON.stringify({userFile, requestedPreviewId, resolvedPreviewId}));
          res.write(`\r\n`);

          // Part 2: ciphertext bytes
          res.write(`--${boundary}\r\n`);
          res.write(`Content-Type: application/octet-stream\r\n\r\n`);

          stream.pipe(res, {end: false});
          stream.on('end', () => {
            res.write(`\r\n--${boundary}--\r\n`);
            res.end();
          });
        } catch (error) {
          console.error('Error streaming multipart userfile', error);
          throw error;
        }
      }),
    );

    // SCH-OK
    // Attach a thumbnail to a file that was already uploaded.
    //
    // The binary and chunked upload routes carry their metadata in an x-userfile-info header,
    // and a base64 JPEG does not fit in Node's 16KB default header limit — so previews get
    // their own small JSON route. Written under the same `<filename>_preview_<id>` name
    // _upload uses, so readers (EImage previewId="0") are unchanged.
    this.router.post(
      '/userfile/uploadPreview',
      express.json({limit: '5mb'}),
      authenticateJWT,
      errorHelper(async (req, res) => {
        const results = await this.userFileService.uploadPreview(RequestContext.instance(req), {
          fileId: req.body?.fileId,
          previewId: req.body?.previewId,
          data: req.body?.data,
          iv: req.body?.iv,
        });
        res.json({
          success: true,
          results,
        });
      }),
    );

    // SCH-OK
    // Chunked upload init: creates/updates the UserFile record and stores chunking metadata.
    // Actual ciphertext chunks are uploaded separately via /userfile/uploadChunk.
    this.router.post(
      '/userfile/uploadChunkedInit',
      express.json({limit: '5mb'}),
      authenticateJWT,
      errorHelper(async (req, res) => {
        const fileRef = await this.userFileService.initChunkedUpload(RequestContext.instance(req), req.body);
        res.json({
          success: true,
          results: fileRef,
        });
      }),
    );

    // SCH-OK
    // Upload a single ciphertext chunk as raw bytes.
    this.router.post(
      '/userfile/uploadChunk',
      express.raw({type: 'application/octet-stream', limit: '70mb'}),
      authenticateJWT,
      errorHelper(async (req, res) => {
        const fileId = req.headers['x-userfile-id'];
        const chunkIndex = req.headers['x-chunk-index'];
        if (typeof fileId !== 'string') {
          throw new Error('Missing x-userfile-id header');
        }
        if (typeof chunkIndex !== 'string') {
          throw new Error('Missing x-chunk-index header');
        }
        const index = Number(chunkIndex);
        if (!Number.isFinite(index) || index < 0) {
          throw new Error('Invalid x-chunk-index');
        }

        const chunkBytes = req.body as Buffer;
        await this.userFileService.uploadChunkBytes(RequestContext.instance(req), fileId, index, chunkBytes);

        res.json({
          success: true,
          results: {ok: true},
        });
      }),
    );

    // SCH-OK
    // Streams a range of ciphertext chunks using a simple framing protocol:
    // [u32be length][bytes] repeated for each chunk.
    this.router.post(
      '/userfile/getCiphertextChunkRange',
      express.json({limit: '2mb'}),
      authenticateJWT,
      errorHelper(async (req, res, next) => {
        try {
          const fileId = req.body?.fileId;
          const startChunk = Number(req.body?.startChunk);
          const chunkCount = Number(req.body?.chunkCount);

          if (typeof fileId !== 'string') {
            throw new Error('Missing fileId');
          }
          if (!Number.isFinite(startChunk) || startChunk < 0) {
            throw new Error('Invalid startChunk');
          }
          if (!Number.isFinite(chunkCount) || chunkCount <= 0 || chunkCount > 256) {
            throw new Error('Invalid chunkCount');
          }

          setStoredFileHeaders(res, null);
          res.set('Content-Type', 'application/octet-stream');

          for (let i = 0; i < chunkCount; i++) {
            // Stop if the client already went away — otherwise we keep opening
            // per-chunk DB streams for a response nobody is reading.
            if (res.writableEnded || res.destroyed) return;

            const idx = startChunk + i;
            const {stream} = await this.userFileService.getUserFileChunkStreamById(
              RequestContext.instance(req),
              fileId,
              idx,
            );
            stream.on('error', function (e) {
              next(e);
            });

            const buf = await streamToBuffer(stream);
            const len = Buffer.alloc(4);
            len.writeUInt32BE(buf.length, 0);
            res.write(len);
            // Respect backpressure: without this, a slow client makes res.write
            // buffer every chunk in memory (up to 256 x chunkSize per request).
            if (!res.write(buf)) {
              await awaitWritableDrain(res);
            }
          }

          if (!res.writableEnded && !res.destroyed) res.end();
        } catch (error) {
          console.error('Error streaming ciphertext chunk range', error);
          throw error;
        }
      }),
    );

    // SCH-OK
    this.router.post(
      '/userfile/upload',
      // This path is excluded from the app-level parsers (see app.ts bigBodyPaths):
      // base64 fileData inflates payloads, so it gets its own larger limits here.
      // Modern clients send JSON; urlencoded kept for older clients.
      express.json({limit: '70mb'}),
      express.urlencoded({
        limit: '70mb',
        extended: true,
        parameterLimit: 50000,
      }),
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/userfile/upload'>, res) => {
        const fileInfo: FileUploadRequest = {
          ufId: req.body.ufId,
          refId: req.body.refId,
          refType: req.body.refType,
          fileType: req.body.fileType || 'image/jpeg',
          filename: req.body.filename,
          encInfo: req.body.encInfo,
          fileData: req.body.fileData,
        };
        if (req.body.previews) {
          fileInfo.previews = req.body.previews;
        }

        const fileRef = await this.userFileService.uploadFile(RequestContext.instance(req), fileInfo);
        res.json({
          success: true,
          results: fileRef,
        });
      }),
    );

    // SCH-OK
    // Binary upload endpoint: accepts raw bytes in request body, with JSON metadata in header.
    // Backward compatible: legacy /userfile/upload remains.
    this.router.post(
      '/userfile/uploadBinary',
      express.raw({
        type: 'application/octet-stream',
        limit: '70mb',
      }),
      authenticateJWT,
      errorHelper(async (req, res) => {
        const fileInfoHeader = req.headers['x-userfile-info'];
        if (typeof fileInfoHeader !== 'string') {
          throw new Error('Missing x-userfile-info header');
        }

        const parsed = JSON.parse(fileInfoHeader);
        const fileBytes = req.body as Buffer;
        const fileRef = await this.userFileService.uploadFileBinary(RequestContext.instance(req), parsed, fileBytes);

        res.json({
          success: true,
          results: fileRef,
        });
      }),
    );

    // SCH-OK
    this.router.post(
      '/userfile/listFilesByRef',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/userfile/listFilesByRef'>, res) => {
        const ctx = RequestContext.instance(req);
        const {refId, refType} = req.body;
        // Files are listed only for an item the person may open, by the rule item reads use, so a
        // friend viewing a network-visible item still gets its list (SEC-5). Apps send only items.
        const allowed =
          refType === 'item' && typeof refId === 'string' && (await this.itemService.canUserViewItem(ctx, refId));
        if (
          !allowed &&
          refuseOrRecord('USERFILE_ACCESS_ENFORCEMENT', {
            req,
            ctx,
            route: '/userfile/listFilesByRef',
            reason: refType === 'item' ? 'item_not_visible' : 'list_ref_type',
            detail: {feature: String(refType).slice(0, 16)},
          })
        ) {
          throw new Error('Not authorized');
        }
        const results = await this.userFileService.listFilesByRef(ctx, refId, refType);
        res.json({
          success: true,
          results: results,
        });
      }),
    );

    // SCH-OK
    this.router.post(
      '/userfile/listByUser',

      authenticateJWT,
      errorHelper(async (req: ApiReq<'/userfile/listByUser'>, res) => {
        const results = await this.userFileService.listFilesForUser(RequestContext.instance(req), getTargetUserId(req));
        res.json({
          success: true,
          results: results,
        });
      }),
    );
  }
}

export default UserFileDataRoute;
