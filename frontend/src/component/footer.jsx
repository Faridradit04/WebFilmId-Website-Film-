import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
    return (
        <footer className="border-t border-white/10 bg-[#121212] py-10">
            <div className="container-pad flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
                <div className="max-w-md">
                    <h2 className="m-0 text-lg font-black text-[#b9f593]">WFilmID</h2>
                    <p className="mt-3 text-sm leading-6 text-neutral-400">
                        A fullstack film and anime library with catalog browsing, episode watching, and admin management.
                    </p>
                </div>
                <div className="flex flex-wrap gap-3 text-sm font-bold text-neutral-300">
                    <Link className="hover:text-[#b9f593]" to="/">Home</Link>
                    <Link className="hover:text-[#b9f593]" to="/anime">Anime</Link>
                    <Link className="hover:text-[#b9f593]" to="/movies">Movies</Link>
                    <Link className="hover:text-[#b9f593]" to="/manage/films">Manage Library</Link>
                </div>
            </div>
            <div className="container-pad mt-8 text-xs font-semibold text-neutral-500">
                Copyright 2026 WFilmID.
            </div>
        </footer>
    );
};

export default Footer;
