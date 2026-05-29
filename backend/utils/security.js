const TEXT_CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;

export class AppError extends Error {
    constructor(message, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
    }
}

export const sanitizeText = (value, maxLength = 255) => {
    if (value === undefined || value === null) return "";
    return String(value).replace(TEXT_CONTROL_CHARS, "").trim().slice(0, maxLength);
};

export const sanitizeOptionalText = (value, maxLength = 255) => {
    const cleaned = sanitizeText(value, maxLength);
    return cleaned || null;
};

export const toPositiveInt = (value, fieldName) => {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed <= 0) {
        throw new AppError(`${fieldName} must be a positive integer`);
    }
    return parsed;
};

export const toOptionalPositiveInt = (value, fieldName) => {
    if (value === undefined || value === null || value === "") return null;
    return toPositiveInt(value, fieldName);
};

export const requireEnum = (value, allowed, fieldName) => {
    if (!allowed.includes(value)) {
        throw new AppError(`${fieldName} is invalid`);
    }
    return value;
};

export const optionalEnum = (value, allowed, fieldName, fallback) => {
    if (value === undefined || value === null || value === "") return fallback;
    return requireEnum(value, allowed, fieldName);
};

export const sanitizeSlug = (value) => {
    const slug = sanitizeText(value, 180).toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new AppError("Slug is invalid");
    }
    return slug;
};

export const sanitizeUrl = (value, fieldName, { required = false } = {}) => {
    const cleaned = sanitizeText(value, 2048);
    if (!cleaned) {
        if (required) throw new AppError(`${fieldName} is required`);
        return null;
    }

    if (cleaned.startsWith("/uploads/")) return cleaned;

    let parsed;
    try {
        parsed = new URL(cleaned);
    } catch {
        throw new AppError(`${fieldName} must be a valid URL`);
    }

    if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new AppError(`${fieldName} must use http or https`);
    }

    return parsed.toString();
};

export const sanitizeIdArray = (value, fieldName) => {
    if (value === undefined || value === null || value === "") return [];
    if (!Array.isArray(value)) throw new AppError(`${fieldName} must be an array`);
    return [...new Set(value.map((item) => toPositiveInt(item, fieldName)))];
};

export const handleControllerError = (res, error, fallbackMessage = "Internal server error") => {
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    console.error(error);
    return res.status(500).json({
        success: false,
        message: fallbackMessage,
    });
};
