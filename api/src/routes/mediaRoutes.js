import { authorizeAdmin } from "../middleware/auth.js";
import { index, indexLength, indexShows, seasonCount, indexNew, getTotals, anchor, create, update } from "../controllers/mediaController.js";
import { Router } from "express";
const router = Router();
import { validateMedia } from "../middleware/recordValidation.js";

router.get("/", index);
router.get("/length", indexLength);
router.get("/shows", indexShows);
router.get("/seasons", seasonCount);
router.get("/new", indexNew);
router.get("/totals", getTotals);
router.get("/anchor", anchor);
router.post("/", [authorizeAdmin, validateMedia], create);
router.put("/:id", [authorizeAdmin, validateMedia], update);

export default router;