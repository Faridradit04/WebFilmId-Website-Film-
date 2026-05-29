import axios from 'axios';
export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || "http://localhost:3040";
const API_BASE_URL = `${API_ORIGIN}/api`;
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type' : 'application/json'
    }
});

api.interceptors.request.use((config)=> {
    const accessToken= localStorage.getItem('accessToken');
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config;
})

api.interceptors.response.use (
    (response)=> response, async (error)=> {
        if (error.response?.status === 401) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.dispatchEvent(new Event('wfilmid-auth-changed'));
        }
        return Promise.reject(error);
    }
)

export default api;
