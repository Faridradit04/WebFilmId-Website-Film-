import React from "react";
import { Link } from "react-router-dom";
import { safeUrl } from "../utils/safeUrl";

const FilmCard = ({ film, compact = false }) => {
    const episodeCount = film?.episodes?.length || film?.latest_episode || 0;
    const posterUrl = safeUrl(film?.poster_url);

    return (
        <Link
            to={`/anime/${film.slug}`}
            className="group block overflow-hidden rounded-lg border border-white/10 bg-[#202020] no-underline shadow-xl shadow-black/20 transition hover:-translate-y-1 hover:border-[#b9f593]/50"
        >
            <div className="poster-fallback relative aspect-[2/3] overflow-hidden">
                {posterUrl ? (
                    <img
                        src={posterUrl}
                        alt={film.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                ) : null}
                <div className={`absolute rounded-md bg-[#b9f593] font-black uppercase tracking-wide text-[#111111] ${compact ? "left-2 top-2 px-1.5 py-0.5 text-[10px]" : "left-3 top-3 px-2.5 py-1 text-xs"}`}>
                    {film.type || "title"}
                </div>
                <div className={`absolute rounded-md bg-black/70 font-bold text-white ${compact ? "bottom-2 right-2 px-1.5 py-0.5 text-[10px]" : "bottom-3 right-3 px-2.5 py-1 text-xs"}`}>
                    {film.status || "ongoing"}
                </div>
            </div>
            <div className={compact ? "space-y-2 p-2.5" : "space-y-3 p-4"}>
                <h3 className={`line-clamp-2 font-black text-white ${compact ? "min-h-[36px] text-xs leading-[18px]" : "min-h-[48px] text-base leading-6"}`}>
                    {film.title}
                </h3>
                <div className={`flex items-center justify-between gap-2 font-bold ${compact ? "text-[10px]" : "text-xs"}`}>
                    <span className={`rounded-md bg-[#2b2b2b] text-[#b9f593] ${compact ? "px-1.5 py-1" : "px-2.5 py-1.5"}`}>
                        {episodeCount ? `${episodeCount} eps` : film.release_year || "New"}
                    </span>
                    <span className="text-neutral-400">{film.release_year || "WFilmID"}</span>
                </div>
            </div>
        </Link>
    );
};

export default FilmCard;
