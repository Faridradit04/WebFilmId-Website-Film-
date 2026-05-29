import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../component/navbar";
import Footer from "../component/footer";

const MainLayout = () => {
    return (
        <div className="app-shell">
            <Navbar />
            <Outlet />
            <Footer />
        </div>
    );
};

export default MainLayout;
