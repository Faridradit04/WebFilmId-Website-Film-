import api from "../api/axios";

export const getDownloadLinks = async () => {
    return await api.get("/download-links");
};

export const getDownloadLinksByEpisode = async (episodeId) => {
    return await api.get(`/download-links/episode/${episodeId}`);
};

export const createDownloadLink = async (data) => {
    return await api.post("/download-links", data);
};

export const updateDownloadLink = async (id, data) => {
    return await api.patch(`/download-links/${id}`, data);
};

export const deleteDownloadLink = async (id) => {
    return await api.delete(`/download-links/${id}`);
};