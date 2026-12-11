import { Router } from "express";
import {
  addToHistory,
  clearHistory,
  getUserHistory,
  login,
  register,
  removeFromHistory,
  getMe,
} from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.route("/login").post(login);
router.route("/register").post(register);
router.route("/add_to_activity").post(requireAuth, addToHistory);
router.route("/get_all_activity").get(requireAuth, getUserHistory);
router.route("/activity").delete(requireAuth, clearHistory);
router.route("/activity/:id").delete(requireAuth, removeFromHistory);
router.route("/me").get(requireAuth, getMe);

export default router;
