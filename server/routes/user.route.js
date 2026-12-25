import express from "express";
import { createUserAccount, authenticateUser, changePassword, signOutUser, getCurrentUserProfile, updateUserProfile, deleteUserAccount } from "../controllers/user.controller.js";
import { isAuthenticated } from "../middleware/auth.middleware.js"
import upload from "../utils/multer.js"
import { validateSignin, validateSignUp } from "../middleware/validation-middleware.js";
import { validatePasswordChange } from "../middleware/validation-middleware.js";

const router = express.Router();

router.post("/sign-up", validateSignUp, createUserAccount);
router.post("/sign-in", validateSignin, authenticateUser);
router.post("/sign-out", signOutUser);

router.get("/profile", isAuthenticated, getCurrentUserProfile);
router.patch("/profile", isAuthenticated, upload.single("avatar"), updateUserProfile);

router.patch("/change-password",
    isAuthenticated,
    validatePasswordChange,
    changePassword
);

router.delete('/account', isAuthenticated, deleteUserAccount)

export default router;