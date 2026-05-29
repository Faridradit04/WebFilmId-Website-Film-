import api from "../api/axios";

export const getVideoSources = async () => {
    return await api.get("/video-sources");
};

export const getVideoSourceByEpisode = async (episodeId) => {
    return await api.get(`/video-sources/episode/${episodeId}`);
};

export const createVideoSource = async (data) => {
    return await api.post("/video-sources", data);
};

export const updateVideoSource = async (id, data) => {
    return await api.patch(`/video-sources/${id}`, data);
};

export const deleteVideoSource = async (id) => {
    return await api.delete(`/video-sources/${id}`);
};