import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
    return (
        <main className="container-pad grid min-h-[calc(100vh-72px)] place-items-center py-12 text-center">
            <div className="glass-panel max-w-lg rounded-lg p-8">
                <p className="text-sm font-black uppercase tracking-wide text-[#b9f593]">404</p>
                <h1 className="mt-3 text-4xl font-black text-white">Page not found</h1>
                <p className="mt-3 text-neutral-400">The page you opened does not exist in WFilmID.</p>
                <Link to="/" className="btn-primary mt-6">Back home</Link>
            </div>
        </main>
    );
};

export default NotFound;
