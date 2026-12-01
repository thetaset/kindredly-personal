import {Router} from 'express';
import {Routes} from '@interfaces/routes.interface';
import {ApiReq} from '@/types/api-types';
import {authenticateJWT, authenticateOptionalJWT, errorHelper} from '@/utils/auth_utils';
import {RequestContext} from '@/base/request_context';
import StandaloneAppService from '@/services/standalone_app.service';
import FamilyGameService from '@/services/family_game.service';

class StandaloneAppRoute implements Routes {
  public router = Router();

  private standaloneAppService = new StandaloneAppService();
  private familyGameService: FamilyGameService | null = null;

  /** Built on first use: NotificationService comes from the container, which is ready by then. */
  private get familyGames(): FamilyGameService {
    return (this.familyGameService ??= new FamilyGameService());
  }

  constructor() {
    console.info(`Initializing routes ${this.constructor.name}`);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(
      '/standaloneApp/list',
      authenticateOptionalJWT,
      errorHelper(async (_req, res) => {
        const result = this.standaloneAppService.listApps();
        res.json({success: true, result: {apps: result}});
      }),
    );

    this.router.post(
      '/standaloneApp/bootstrap',
      authenticateOptionalJWT,
      errorHelper(async (req: ApiReq<'/standaloneApp/bootstrap'>, res) => {
        const result = await this.standaloneAppService.getBootstrap(
          RequestContext.instance(req),
          req.body.slug,
          req.body.redirectPath,
        );
        res.json({success: true, result});
      }),
    );

    // Family games (HAT-1384): your move, from the device of whoever just played.
    this.router.post(
      '/familyGame/turnNotice',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/familyGame/turnNotice'>, res) => {
        const result = await this.familyGames.sendTurnNotice(RequestContext.instance(req), req.body);
        res.json({success: true, result});
      }),
    );

    this.router.post(
      '/familyGame/turnSeen',
      authenticateJWT,
      errorHelper(async (req: ApiReq<'/familyGame/turnSeen'>, res) => {
        const result = await this.familyGames.markTurnSeen(RequestContext.instance(req), req.body);
        res.json({success: true, result});
      }),
    );
  }
}

export default StandaloneAppRoute;
