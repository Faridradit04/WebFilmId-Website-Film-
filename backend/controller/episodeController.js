import slugify from "slugify";
import {
    Episode,
    Title,
    VideoSource,
    DownloadLink,
} from "../model/RelasiModel.js";
import {
    AppError,
    handleControllerError,
    sanitizeOptionalText,
    sanitizeText,
    sanitizeUrl,
    toOptionalPositiveInt,
    toPositiveInt,
} from "../utils/security.js";

const hasField = (body, field) => Object.prototype.hasOwnProperty.call(body, field);

const buildEpisodePayload = (body, titleData = null, existingEpisode = null) => {
    const titleId = body.title_id === undefined
        ? existingEpisode?.title_id
        : toPositiveInt(body.title_id, "title_id");
    const episodeNumber = body.episode_number === undefined
        ? existingEpisode?.episode_number
        : toPositiveInt(body.episode_number, "episode_number");

    if (!titleId) throw new AppError("title_id is required");
    if (!episodeNumber) throw new AppError("episode_number is required");

    const title = hasField(body, "title")
        ? sanitizeOptionalText(body.title, 180)
        : existingEpisode?.title ?? null;
    const slugBase = titleData
        ? `${titleData.title} episode ${episodeNumber}`
        : `${existingEpisode?.title ?? "episode"} ${episodeNumber}`;
    const releaseDate = hasField(body, "release_date")
        ? (body.release_date ? sanitizeText(body.release_date, 20) : null)
        : existingEpisode?.release_date ?? null;

    if (releaseDate && !/^\d{4}-\d{2}-\d{2}$/.test(releaseDate)) {
        throw new AppError("release_date is invalid");
    }

    return {
        title_id: titleId,
        episode_number: episodeNumber,
        title,
        slug: body.episode_number !== undefined || body.title_id !== undefined
            ? slugify(slugBase, { lower: true, strict: true })
            : existingEpisode?.slug,
        thumbnail_url: hasField(body, "thumbnail_url")
            ? sanitizeUrl(body.thumbnail_url, "thumbnail_url")
            : existingEpisode?.thumbnail_url ?? null,
        duration_minutes: hasField(body, "duration_minutes")
            ? toOptionalPositiveInt(body.duration_minutes, "duration_minutes")
            : existingEpisode?.duration_minutes ?? null,
        release_date: releaseDate,
    };
};

export const getEpisodes = async (req, res) => {
    try {
        const episodes = await Episode.findAll({
            include: [
                {
                    model: Title,
                    as: "anime",
                    attributes: ["id", "title", "slug", "type", "poster_url"],
                },
                {
                    model: VideoSource,
                },
                {
                    model: DownloadLink,
                },
            ],
            order: [["id", "DESC"]],
        });

        res.status(200).json({
            success: true,
            data: episodes,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const getEpisodeById = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const episode = await Episode.findByPk(id, {
            include: [
                {
                    model: Title,
                    as: "anime",
                    attributes: ["id", "title", "slug", "type", "poster_url"],
                },
                {
                    model: VideoSource,
                },
                {
                    model: DownloadLink,
                },
            ],
        });

        if (!episode) {
            return res.status(404).json({
                message: "Episode tidak ditemukan",
            });
        }

        res.status(200).json({
            success: true,
            data: episode,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const createEpisode = async (req, res) => {
    try {
        const title_id = toPositiveInt(req.body.title_id, "title_id");
        const titleData = await Title.findByPk(title_id);

        if (!titleData) {
            return res.status(404).json({
                message: "Title/anime tidak ditemukan",
            });
        }

        const payload = buildEpisodePayload(req.body, titleData);
        const episode = await Episode.create(payload);

        res.status(201).json({
            success: true,
            message: "Episode berhasil dibuat",
            data: episode,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const updateEpisode = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const episode = await Episode.findByPk(id);

        if (!episode) {
            return res.status(404).json({
                message: "Episode tidak ditemukan",
            });
        }

        const nextTitleId = req.body.title_id === undefined
            ? episode.title_id
            : toPositiveInt(req.body.title_id, "title_id");
        const titleData = await Title.findByPk(nextTitleId);
        if (!titleData) {
            return res.status(404).json({
                message: "Title/anime tidak ditemukan",
            });
        }

        await episode.update(buildEpisodePayload(req.body, titleData, episode));

        res.status(200).json({
            success: true,
            message: "Episode berhasil diupdate",
            data: episode,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const deleteEpisode = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const episode = await Episode.findByPk(id);

        if (!episode) {
            return res.status(404).json({
                message: "Episode tidak ditemukan",
            });
        }

        await episode.destroy();

        res.status(200).json({
            success: true,
            message: "Episode berhasil dihapus",
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};
