import api from "../api/axios";

export const getEpisodes = async () => {
    return await api.get("/episodes");
};

export const getEpisodeById = async (id) => {
    return await api.get(`/episodes/${id}`);
};

export const createEpisode = async (data) => {
    return await api.post("/episodes", data);
};

export const updateEpisode = async (id, data) => {
    return await api.patch(`/episodes/${id}`, data);
};

export const deleteEpisode = async (id) => {
    return await api.delete(`/episodes/${id}`);
};