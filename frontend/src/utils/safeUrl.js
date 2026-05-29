import { API_ORIGIN } from "../api/axios";

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

export const safeUrl = (value, fallback = "") => {
    if (!value) return fallback;

    const raw = String(value).trim();
    if (!raw) return fallback;

    if (raw.startsWith("/uploads/")) {
        return `${API_ORIGIN}${raw}`;
    }

    try {
        const parsed = new URL(raw);
        return ALLOWED_PROTOCOLS.has(parsed.protocol) ? parsed.toString() : fallback;
    } catch {
        return fallback;
    }
};

export const hasSafeUrl = (value) => Boolean(safeUrl(value));
