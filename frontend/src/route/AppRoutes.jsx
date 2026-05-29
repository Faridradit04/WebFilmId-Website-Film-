import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminRoute from "../auth/AdminRoute";
import MainLayout from "../layout/mainLayout";
import DetailFilm from "../pages/detailfilm";
import Home from "../pages/home";
import Login from "../pages/login";
import ManageEpisode from "../pages/manageEpisode";
import ManageFilm from "../pages/managefilm";
import NotFound from "../pages/notFound";
import Register from "../pages/register";
import WatchEpisode from "../pages/watchepisode";

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/anime" element={<Home forcedType="anime" />} />
                    <Route path="/movies" element={<Home forcedType="movie" />} />
                    <Route path="/genres" element={<Home />} />
                    <Route path="/anime/:slug" element={<DetailFilm />} />
                    <Route path="/anime/:slug/episode/:episodeId" element={<WatchEpisode />} />
                    <Route path="/manage/films" element={<AdminRoute><ManageFilm /></AdminRoute>} />
                    <Route path="/manage/episodes" element={<AdminRoute><ManageEpisode /></AdminRoute>} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
};

export default AppRoutes;
