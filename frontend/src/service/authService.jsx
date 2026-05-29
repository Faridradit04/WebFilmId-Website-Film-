import api from "../api/axios";

export const login = async (credentials) => {
    return await api.post("/login", credentials);
};

export const register = async (payload) => {
    return await api.post("/register", payload);
};

export const logout = async () => {
    return await api.delete("/logout");
};

export const getProfile = async () => {
    return await api.get("/me");
};
