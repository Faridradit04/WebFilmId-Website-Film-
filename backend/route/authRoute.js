// routes/AuthRoute.js

import express from "express";

import {
    register,
    login,
    logout,
    getProfile,
} from "../controller/authController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();


// REGISTER
router.post("/register", register);


// LOGIN
router.post("/login", login);


// LOGOUT
router.delete("/logout", logout);


// GET CURRENT USER
router.get("/me", verifyToken, getProfile);


export default router;