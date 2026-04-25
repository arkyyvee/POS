import express from "express";
import {
  createMenuItem,
  deleteMenuItem,
  getCafeCategories,
  getMenuItems,
  updateMenuItem
} from "../controllers/menuItemController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.get("/categories", getCafeCategories);
router.route("/").get(getMenuItems).post(createMenuItem);
router.route("/:id").put(updateMenuItem).delete(deleteMenuItem);

export default router;
