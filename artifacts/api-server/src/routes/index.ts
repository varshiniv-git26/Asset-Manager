import { Router, type IRouter } from "express";
import healthRouter from "./health";
import weatherRouter from "./weather";
import aiRouter from "./ai";
import savedRoutesRouter from "./saved-routes";
import tripsRouter from "./trips";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(weatherRouter);
router.use(aiRouter);
router.use(savedRoutesRouter);
router.use(tripsRouter);
router.use(analyticsRouter);

export default router;
