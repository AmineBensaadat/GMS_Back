import express from "express";
import {
  getSubscriptions,
  getSubscriptionById,
  getSubscriptionsByMemberId,
  createSubscription,
  createSubscriptionAuto,
  updateSubscription,
  deleteSubscription,
  getActiveSubscriptions,
  getExpiringSubscriptions,
  renewSubscription,
} from "../controllers/subscriptionsController.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

// All routes are protected with verifyToken middleware
router.get("/", verifyToken, getSubscriptions);
router.get("/active", verifyToken, getActiveSubscriptions);
router.get("/expiring", verifyToken, getExpiringSubscriptions);
router.get("/:id", verifyToken, getSubscriptionById);
router.get("/member/:memberId", verifyToken, getSubscriptionsByMemberId);
router.post("/", verifyToken, createSubscription);
router.post("/auto", verifyToken, createSubscriptionAuto);
router.put("/:id", verifyToken, updateSubscription);
router.put("/:id/renew", verifyToken, renewSubscription);
router.delete("/:id", verifyToken, deleteSubscription);

export default router;