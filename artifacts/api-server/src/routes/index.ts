import { Router, type IRouter } from "express";
import healthRouter from "./health";
import compareRouter from "./compare";
import summarizeRouter from "./summarize";
import historyRouter from "./history";

const router: IRouter = Router();

router.use(healthRouter);
router.use(compareRouter);
router.use(summarizeRouter);
router.use(historyRouter);

export default router;
