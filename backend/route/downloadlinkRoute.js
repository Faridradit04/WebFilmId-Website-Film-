import express from "express";

import {
    getDownloadLinks,
    getDownloadLinksByEpisode,
    createDownloadLink,
    updateDownloadLink,
    deleteDownloadLink,
} from "../controller/downloadlinkController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/download-links", getDownloadLinks);
router.get("/download-links/episode/:episodeId", getDownloadLinksByEpisode);
router.post("/download-links", verifyToken, adminOnly, createDownloadLink);
router.patch("/download-links/:id", verifyToken, adminOnly, updateDownloadLink);
router.delete("/download-links/:id", verifyToken, adminOnly, deleteDownloadLink);

export default router;
