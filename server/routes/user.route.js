import express from "express";
import { createUserAccount, authenticateUser, signOutUser, getCurrentUserProfile, updateUserProfile } from "../controllers/user.controller.js";
import { isAuthenticated } from "../middleware/auth.middleware.js"
import upload from "../utils/multer.js"
import { validateSignUp } from "../middleware/validation-middleware.js";

const router = express.Router();

router.post("/sign-up", validateSignUp, createUserAccount);
router.post("/sign-in", authenticateUser);
router.post("/sign-out", signOutUser);

router.get("/profile", isAuthenticated, getCurrentUserProfile);
router.patch("/profile", isAuthenticated, upload.single("avatar"), updateUserProfile);

export default router;