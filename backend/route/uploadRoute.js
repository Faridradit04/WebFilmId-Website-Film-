// routes/UploadRoute.js

import express from "express";

import {
    uploadImage,
    uploadVideo
} from "../controller/uploadController.js";

import {
    uploadImageMiddleware,
    uploadVideoMiddleware
} from "../middleware/uploadMiddleware.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();


// IMAGE
router.post(
    "/upload/image",
    verifyToken,
    adminOnly,
    uploadImageMiddleware.single("image"),
    uploadImage
);


// VIDEO
router.post(
    "/upload/video",
    verifyToken,
    adminOnly,
    uploadVideoMiddleware.single("video"),
    uploadVideo
);

export default router;
