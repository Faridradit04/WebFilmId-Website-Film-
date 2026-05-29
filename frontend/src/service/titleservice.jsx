// src/api/titleApi.js

import api from "../api/axios";


// ======================================
// GET ALL TITLES
// ======================================

export const getTitles = async () => {
    return await api.get("/titles");
};


// ======================================
// GET TITLE BY ID
// ======================================

export const getTitleById = async (id) => {
    return await api.get(`/titles/id/${id}`);
};


// ======================================
// GET TITLE BY SLUG
// ======================================

export const getTitleBySlug = async (slug) => {
    return await api.get(`/titles/${slug}`);
};


// ======================================
// CREATE TITLE
// ======================================

export const createTitle = async (data) => {
    return await api.post("/titles", data);
};


// ======================================
// UPDATE TITLE
// ======================================

export const updateTitle = async (id, data) => {
    return await api.patch(`/titles/${id}`, data);
};


// ======================================
// DELETE TITLE
// ======================================

export const deleteTitle = async (id) => {
    return await api.delete(`/titles/${id}`);
};