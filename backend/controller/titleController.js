import slugify from "slugify";
import { Title, Genre, Episode } from "../model/RelasiModel.js";
import {
    AppError,
    handleControllerError,
    sanitizeIdArray,
    sanitizeOptionalText,
    sanitizeSlug,
    sanitizeText,
    sanitizeUrl,
    toOptionalPositiveInt,
    toPositiveInt,
    optionalEnum,
} from "../utils/security.js";

const TITLE_TYPES = ["anime", "movie", "series"];
const TITLE_STATUSES = ["ongoing", "completed", "upcoming"];
const hasField = (body, field) => Object.prototype.hasOwnProperty.call(body, field);

const buildTitlePayload = (body, existingTitle = null) => {
    const title = sanitizeText(body.title ?? existingTitle?.title, 180);
    if (!title) throw new AppError("Title is required");

    const releaseYear = hasField(body, "release_year")
        ? toOptionalPositiveInt(body.release_year, "release_year")
        : existingTitle?.release_year ?? null;
    if (releaseYear && (releaseYear < 1900 || releaseYear > 2100)) {
        throw new AppError("release_year is invalid");
    }

    return {
        title,
        slug: body.title
            ? slugify(title, { lower: true, strict: true })
            : existingTitle?.slug,
        synopsis: hasField(body, "synopsis")
            ? sanitizeOptionalText(body.synopsis, 5000)
            : existingTitle?.synopsis ?? null,
        type: optionalEnum(body.type, TITLE_TYPES, "type", existingTitle?.type ?? "anime"),
        status: optionalEnum(body.status, TITLE_STATUSES, "status", existingTitle?.status ?? "ongoing"),
        release_year: releaseYear,
        poster_url: hasField(body, "poster_url")
            ? sanitizeUrl(body.poster_url, "poster_url")
            : existingTitle?.poster_url ?? null,
    };
};

export const getTitles = async (req, res) => {
    try {
        const titles = await Title.findAll({
            include: [
                {
                    model: Genre,
                    through: { attributes: [] },
                },
                {
                    model: Episode,
                    as: "episodes",
                },
            ],
            order: [["id", "DESC"]],
        });

        res.status(200).json({
            success: true,
            data: titles,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const getTitleById = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const title = await Title.findByPk(id, {
            include: [
                {
                    model: Genre,
                    through: { attributes: [] },
                },
                {
                    model: Episode,
                    as: "episodes",
                },
            ],
        });

        if (!title) {
            return res.status(404).json({
                message: "Title tidak ditemukan",
            });
        }

        res.status(200).json({
            success: true,
            data: title,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const getTitleBySlug = async (req, res) => {
    try {
        const slug = sanitizeSlug(req.params.slug);
        const title = await Title.findOne({
            where: {
                slug,
            },
            include: [
                {
                    model: Genre,
                    through: { attributes: [] },
                },
                {
                    model: Episode,
                    as: "episodes",
                },
            ],
        });

        if (!title) {
            return res.status(404).json({
                message: "Title tidak ditemukan",
            });
        }

        res.status(200).json({
            success: true,
            data: title,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const createTitle = async (req, res) => {
    try {
        const payload = buildTitlePayload(req.body);
        const genreIds = sanitizeIdArray(req.body.genre_ids, "genre_ids");
        const newTitle = await Title.create(payload);

        if (genreIds.length > 0) {
            await newTitle.setGenres(genreIds);
        }

        res.status(201).json({
            success: true,
            message: "Title berhasil dibuat",
            data: newTitle,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const updateTitle = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const titleData = await Title.findByPk(id);

        if (!titleData) {
            return res.status(404).json({
                message: "Title tidak ditemukan",
            });
        }

        const payload = buildTitlePayload(req.body, titleData);
        await titleData.update(payload);

        if (req.body.genre_ids !== undefined) {
            await titleData.setGenres(sanitizeIdArray(req.body.genre_ids, "genre_ids"));
        }

        res.status(200).json({
            success: true,
            message: "Title berhasil diupdate",
            data: titleData,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const deleteTitle = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const titleData = await Title.findByPk(id);

        if (!titleData) {
            return res.status(404).json({
                message: "Title tidak ditemukan",
            });
        }

        await titleData.destroy();

        res.status(200).json({
            success: true,
            message: "Title berhasil dihapus",
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};
