import express from "express";

import {
    getGenres,
    createGenre,
    updateGenre,
    deleteGenre,
} from "../controller/genreController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/genres", getGenres);
router.post("/genres", verifyToken, adminOnly, createGenre);
router.patch("/genres/:id", verifyToken, adminOnly, updateGenre);
router.delete("/genres/:id", verifyToken, adminOnly, deleteGenre);

export default router;
