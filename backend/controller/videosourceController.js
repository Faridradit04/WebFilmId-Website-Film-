import { VideoSource, Episode, Title } from "../model/RelasiModel.js";
import {
    AppError,
    handleControllerError,
    optionalEnum,
    sanitizeOptionalText,
    sanitizeUrl,
    toPositiveInt,
} from "../utils/security.js";

const RESOLUTIONS = ["360p", "480p", "720p", "1080p", "4k"];
const FORMATS = ["mp4", "m3u8", "embed"];

const buildVideoSourcePayload = (body, existing = null) => ({
    episode_id: body.episode_id === undefined
        ? existing?.episode_id
        : toPositiveInt(body.episode_id, "episode_id"),
    resolution: optionalEnum(body.resolution, RESOLUTIONS, "resolution", existing?.resolution),
    video_url: body.video_url === undefined
        ? existing?.video_url
        : sanitizeUrl(body.video_url, "video_url", { required: true }),
    server_name: body.server_name === undefined
        ? existing?.server_name
        : sanitizeOptionalText(body.server_name, 120),
    format: optionalEnum(body.format, FORMATS, "format", existing?.format ?? "mp4"),
});

const requireVideoSourcePayload = (payload) => {
    if (!payload.episode_id) throw new AppError("episode_id is required");
    if (!payload.resolution) throw new AppError("resolution is required");
    if (!payload.video_url) throw new AppError("video_url is required");
    return payload;
};

export const getVideoSources = async (req, res) => {
    try {
        const videoSources = await VideoSource.findAll({
            include: [
                {
                    model: Episode,
                    include: [
                        {
                            model: Title,
                            as: "anime",
                        },
                    ],
                },
            ],
            order: [["id", "DESC"]],
        });

        res.status(200).json({
            success: true,
            data: videoSources,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const getVideoSourceByEpisode = async (req, res) => {
    try {
        const episodeId = toPositiveInt(req.params.episodeId, "episodeId");
        const videoSources = await VideoSource.findAll({
            where: {
                episode_id: episodeId,
            },
        });

        res.status(200).json({
            success: true,
            data: videoSources,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const createVideoSource = async (req, res) => {
    try {
        const payload = requireVideoSourcePayload(buildVideoSourcePayload(req.body));
        const episode_id = toPositiveInt(payload.episode_id, "episode_id");
        const episode = await Episode.findByPk(episode_id);

        if (!episode) {
            return res.status(404).json({
                message: "Episode tidak ditemukan",
            });
        }

        const videoSource = await VideoSource.create(payload);

        res.status(201).json({
            success: true,
            message: "Video source berhasil dibuat",
            data: videoSource,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const updateVideoSource = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const videoSource = await VideoSource.findByPk(id);

        if (!videoSource) {
            return res.status(404).json({
                message: "Video source tidak ditemukan",
            });
        }

        const payload = requireVideoSourcePayload(buildVideoSourcePayload(req.body, videoSource));
        const episode = await Episode.findByPk(payload.episode_id);
        if (!episode) {
            return res.status(404).json({
                message: "Episode tidak ditemukan",
            });
        }

        await videoSource.update(payload);

        res.status(200).json({
            success: true,
            message: "Video source berhasil diupdate",
            data: videoSource,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const deleteVideoSource = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const videoSource = await VideoSource.findByPk(id);

        if (!videoSource) {
            return res.status(404).json({
                message: "Video source tidak ditemukan",
            });
        }

        await videoSource.destroy();

        res.status(200).json({
            success: true,
            message: "Video source berhasil dihapus",
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};
