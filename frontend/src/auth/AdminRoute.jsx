import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const readUser = () => {
    try {
        return JSON.parse(localStorage.getItem("user"));
    } catch {
        return null;
    }
};

const AdminRoute = ({ children }) => {
    const location = useLocation();
    const token = localStorage.getItem("accessToken");
    const user = readUser();

    if (!token) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    if (user?.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminRoute;
