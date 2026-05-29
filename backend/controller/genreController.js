import { Genre, Title } from "../model/RelasiModel.js";
import {
    AppError,
    handleControllerError,
    sanitizeText,
    toPositiveInt,
} from "../utils/security.js";

const sanitizeGenreName = (value) => {
    const name = sanitizeText(value, 80);
    if (!name) throw new AppError("Genre name is required");
    return name;
};

export const getGenres = async (req, res) => {
    try {
        const genres = await Genre.findAll({
            include: [
                {
                    model: Title,
                    through: { attributes: [] },
                },
            ],
            order: [["id", "DESC"]],
        });

        res.status(200).json({
            success: true,
            data: genres,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const createGenre = async (req, res) => {
    try {
        const name = sanitizeGenreName(req.body.name);

        const genre = await Genre.create({
            name,
        });

        res.status(201).json({
            success: true,
            message: "Genre berhasil dibuat",
            data: genre,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const updateGenre = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const genre = await Genre.findByPk(id);

        if (!genre) {
            return res.status(404).json({
                message: "Genre tidak ditemukan",
            });
        }

        await genre.update({
            name: sanitizeGenreName(req.body.name),
        });

        res.status(200).json({
            success: true,
            message: "Genre berhasil diupdate",
            data: genre,
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};

export const deleteGenre = async (req, res) => {
    try {
        const id = toPositiveInt(req.params.id, "id");
        const genre = await Genre.findByPk(id);

        if (!genre) {
            return res.status(404).json({
                message: "Genre tidak ditemukan",
            });
        }

        await genre.destroy();

        res.status(200).json({
            success: true,
            message: "Genre berhasil dihapus",
        });
    } catch (error) {
        handleControllerError(res, error);
    }
};
