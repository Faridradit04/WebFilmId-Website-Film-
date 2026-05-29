import express from "express";

import {
    getTitles,
    getTitleById,
    getTitleBySlug,
    createTitle,
    updateTitle,
    deleteTitle,
} from "../controller/titleController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/titles", getTitles);
router.get("/titles/id/:id", getTitleById);
router.get("/titles/:slug", getTitleBySlug);
router.post("/titles", verifyToken, adminOnly, createTitle);
router.patch("/titles/:id", verifyToken, adminOnly, updateTitle);
router.delete("/titles/:id", verifyToken, adminOnly, deleteTitle);

export default router;
