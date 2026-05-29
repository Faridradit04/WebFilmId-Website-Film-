// controllers/UploadController.js
import { handleControllerError } from "../utils/security.js";

const getPublicUrl = (filename) => {
    const origin = process.env.API_PUBLIC_ORIGIN || `http://localhost:${process.env.PORT || 5000}`;
    return `${origin}/uploads/${filename}`;
};

export const uploadImage = async (req, res) => {
    try {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "File image tidak ditemukan"
            });
        }

        const imageUrl = getPublicUrl(req.file.filename);

        res.status(200).json({
            success: true,
            message: "Image berhasil diupload",
            data: {
                filename: req.file.filename,
                url: imageUrl,
                size: req.file.size
            }
        });

    } catch (error) {
        handleControllerError(res, error);
    }
};


export const uploadVideo = async (req, res) => {
    try {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "File video tidak ditemukan"
            });
        }

        const videoUrl = getPublicUrl(req.file.filename);

        res.status(200).json({
            success: true,
            message: "Video berhasil diupload",
            data: {
                filename: req.file.filename,
                url: videoUrl,
                size: req.file.size
            }
        });

    } catch (error) {
        handleControllerError(res, error);
    }
};
