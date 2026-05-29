import api from "../api/axios";

export const getGenres = async () => {
    return await api.get("/genres");
};

export const createGenre = async (data) => {
    return await api.post("/genres", data);
};

export const updateGenre = async (id, data) => {
    return await api.patch(`/genres/${id}`, data);
};

export const deleteGenre = async (id) => {
    return await api.delete(`/genres/${id}`);
};