import { Router, type IRouter } from "express";
import healthRouter from "./health";
import compareRouter from "./compare";
import summarizeRouter from "./summarize";

const router: IRouter = Router();

router.use(healthRouter);
router.use(compareRouter);
router.use(summarizeRouter);

export default router;
