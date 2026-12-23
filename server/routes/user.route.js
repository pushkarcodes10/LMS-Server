import express from "express";
import { createUserAccount, authenticateUser, signOutUser, getCurrentUserProfile, updateUserProfile, deleteUserAccount } from "../controllers/user.controller.js";
import { isAuthenticated } from "../middleware/auth.middleware.js"
import upload from "../utils/multer.js"
import { validateSignin, validateSignUp } from "../middleware/validation-middleware.js";
import { changeUserPassword } from "../../../../Practice-Codes/server-solution/controllers/user.controller.js";
import { isAuthenticated } from "../../../../Practice-Codes/server-solution/middleware/auth.middleware.js";
import { validatePasswordChange } from "../../../../Practice-Codes/server-solution/middleware/validation.middleware.js";
import { router } from "../../../../Practice-Codes/server-solution/routes/user.route.js";

const router = express.Router();

router.post("/sign-up", validateSignUp, createUserAccount);
router.post("/sign-in", validateSignin, authenticateUser);
router.post("/sign-out", signOutUser);

router.get("/profile", isAuthenticated, getCurrentUserProfile);
router.patch("/profile", isAuthenticated, upload.single("avatar"), updateUserProfile);

router.patch("/change-password",
    isAuthenticated,
    validatePasswordChange,
    changeUserPassword
);

router.delete('/account', isAuthenticated, deleteUserAccount)

export default router;