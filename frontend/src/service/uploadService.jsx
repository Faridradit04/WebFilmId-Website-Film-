import api from "../api/axios";

export const uploadImage = async (file) => {
    const formData = new FormData();

    formData.append("image", file);

    return await api.post("/upload/image", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const uploadVideo = async (file) => {
    const formData = new FormData();

    formData.append("video", file);

    return await api.post("/upload/video", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};