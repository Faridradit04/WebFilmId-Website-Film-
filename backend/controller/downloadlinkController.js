import { DownloadLink, Episode, Title } from "../model/RelasiModel.js";
import {
    AppError,
    handleControllerError,
    optionalEnum,
    sanitizeOptionalText,
    sanitizeUrl,
    toPositiveInt,
} from "../utils/security.js";

const RESOLUTIONS = ["360p", "480p", "720p", "1080p", "4k"];

const buildDownloadLinkPayload = (body, existing = null) => ({
    episode_id: body.episode_id === undefined
        ? existing?.episode_id
        : toPositiveInt(body.episode_id, "episode_id"),
    resolution: optionalEnum(body.resolution, RESOLUTIONS, "resolution", existing?.resolution),
    download_url: body.download_url === undefined
        ? existing?.download_url
        : sanitizeUrl(body.download_url, "download_url", { required: true }),
    provider: body.provider === undefined
        ? existing?.provider
        : sanitizeOptionalText(body.provider, 120),
    file_size: body.file_size === undefined
        ? existing?.file_size
        : sanitizeOptionalText(body.file_size, 80),
});

const requireDownloadLinkPayload = (payload) => {
    if (!payload.episode_id) throw new AppError("episode_id is required");
    if (!payload.resolution) throw new AppError("resolution is required");
    if (!payload.download_url) throw new AppError("download_url is required");
    return payload;
};

export const getDownloadLinks = async (req, res) => {
    try {
        const downloadLinks = await DownloadLink.findAll({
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
            data: downloadLinks,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const getDownloadLinksByEpisode = async (req, res) => {
    try {
        const episodeId = toPositiveInt(req.params.episodeId, "episodeId");
        const downloadLinks = await DownloadLink.findAll({
            where: {
                episode_id: episodeId,
            },
        });

        res.status(200).json({
            success: true,
            data: downloadLinks,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const createDownloadLink = async (req, res) => {
    try {
        const payload = requireDownloadLinkPayload(buildDownloadLinkPayload(req.body));
        const episode_id = toPositiveInt(payload.episode_id, "episode_id");
        const episode = await Episode.findByPk(episode_id);

        if (!episode) {
            return res.status(404).json({
                message: "Episode tidak ditemukan",
            });
        }

        const downloadLink = await DownloadLink.create(payload);

        res.status(201).json({
            success: true,
            message: "Download link berhasil dibuat",
            data: downloadLink,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const updateDownloadLink = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const downloadLink = await DownloadLink.findByPk(id);

        if (!downloadLink) {
            return res.status(404).json({
                message: "Download link tidak ditemukan",
            });
        }

        const payload = requireDownloadLinkPayload(buildDownloadLinkPayload(req.body, downloadLink));
        const episode = await Episode.findByPk(payload.episode_id);
        if (!episode) {
            return res.status(404).json({
                message: "Episode tidak ditemukan",
            });
        }

        await downloadLink.update(payload);

        res.status(200).json({
            success: true,
            message: "Download link berhasil diupdate",
            data: downloadLink,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const deleteDownloadLink = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const downloadLink = await DownloadLink.findByPk(id);

        if (!downloadLink) {
            return res.status(404).json({
                message: "Download link tidak ditemukan",
            });
        }

        await downloadLink.destroy();

        res.status(200).json({
            success: true,
            message: "Download link berhasil dihapus",
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};
