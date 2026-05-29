import express from "express";

import {
    getVideoSources,
    getVideoSourceByEpisode,
    createVideoSource,
    updateVideoSource,
    deleteVideoSource,
} from "../controller/videosourceController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/video-sources", getVideoSources);
router.get("/video-sources/episode/:episodeId", getVideoSourceByEpisode);
router.post("/video-sources", verifyToken, adminOnly, createVideoSource);
router.patch("/video-sources/:id", verifyToken, adminOnly, updateVideoSource);
router.delete("/video-sources/:id", verifyToken, adminOnly, deleteVideoSource);

export default router;
