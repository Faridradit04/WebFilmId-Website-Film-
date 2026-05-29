import express from "express";

import {
    getEpisodes,
    getEpisodeById,
    createEpisode,
    updateEpisode,
    deleteEpisode,
} from "../controller/episodeController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/episodes", getEpisodes);
router.get("/episodes/:id", getEpisodeById);
router.post("/episodes", verifyToken, adminOnly, createEpisode);
router.patch("/episodes/:id", verifyToken, adminOnly, updateEpisode);
router.delete("/episodes/:id", verifyToken, adminOnly, deleteEpisode);

export default router;
