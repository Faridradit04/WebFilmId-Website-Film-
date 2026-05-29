import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import db from "./config/config.js";

import "./model/RelasiModel.js";
import authRoute from "./route/authRoute.js"
import TitleRoute from "./route/titleRoute.js";
import GenreRoute from "./route/genreRoute.js";
import EpisodeRoute from "./route/episodeRoute.js";
import VideoSourceRoute from "./route/videosourceRoute.js";
import DownloadLinkRoute from "./route/downloadlinkRoute.js";
import UploadRoute from "./route/uploadRoute.js";

dotenv.config();

const app = express();
app.disable("x-powered-by");

app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "blob:", "https:"],
            mediaSrc: ["'self'", "blob:", "https:"],
            frameSrc: ["'self'", "https:"],
        },
    },
}));
app.use(cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
}));
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    standardHeaders: true,
    legacyHeaders: false,
}));
app.use("/api/login", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
}));
app.use("/api/register", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
}));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));

app.use("/uploads", express.static("uploads", {
    dotfiles: "deny",
    fallthrough: false,
    immutable: true,
    maxAge: "7d",
    setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
    },
}));
app.use("/api",authRoute);
app.use("/api", TitleRoute);
app.use("/api", GenreRoute);
app.use("/api", EpisodeRoute);
app.use("/api", VideoSourceRoute);
app.use("/api", DownloadLinkRoute);
app.use("/api", UploadRoute);

const PORT = process.env.PORT || 5000;

(async () => {
    try {
        await db.authenticate();
        console.log("Database connected");

        await db.sync();
        console.log("Database synced");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.log(error);
    }
})();
