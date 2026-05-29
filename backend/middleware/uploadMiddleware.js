// middleware/UploadMiddleware.js

import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const UPLOAD_DIR = "uploads";
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const imageMimeTypes = new Map([
    ["image/jpeg", [".jpg", ".jpeg"]],
    ["image/png", [".png"]],
    ["image/webp", [".webp"]],
]);

const videoMimeTypes = new Map([
    ["video/mp4", [".mp4"]],
    ["video/webm", [".webm"]],
    ["video/quicktime", [".mov"]],
    ["video/x-matroska", [".mkv"]],
    ["video/x-msvideo", [".avi"]],
]);

const hasSafeExtension = (file, allowedTypes) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExtensions = allowedTypes.get(file.mimetype);
    return Boolean(allowedExtensions?.includes(ext));
};

// STORAGE
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, UPLOAD_DIR);
    },

    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
    }
});


// FILTER IMAGE
const imageFilter = (req, file, cb) => {
    if (hasSafeExtension(file, imageMimeTypes)) {
        return cb(null, true);
    }

    cb(new Error("Format image tidak didukung"));
};


// FILTER VIDEO
const videoFilter = (req, file, cb) => {
    if (hasSafeExtension(file, videoMimeTypes)) {
        return cb(null, true);
    }

    cb(new Error("Format video tidak didukung"));
};


// IMAGE UPLOAD
export const uploadImageMiddleware = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: imageFilter
});


// VIDEO UPLOAD
export const uploadVideoMiddleware = multer({
    storage,
    limits: {
        fileSize: 500 * 1024 * 1024
    },
    fileFilter: videoFilter
});
