import React from "react";
import { Link } from "react-router-dom";
import { safeUrl } from "../utils/safeUrl";
import { formatDate } from "../utils/slug";

const EpisodeCard = ({ episode, animeSlug }) => {
    const thumbnailUrl = safeUrl(episode?.thumbnail_url);

    return (
        <Link
            to={`/anime/${animeSlug}/episode/${episode.id}`}
            className="group flex flex-col overflow-hidden rounded-lg border border-white/10 bg-[#202020] no-underline transition hover:border-[#b9f593]/50 md:flex-row"
        >
            <div className="poster-fallback relative aspect-video md:w-64 md:shrink-0">
                {thumbnailUrl ? (
                    <img
                        src={thumbnailUrl}
                        alt={episode.title || `Episode ${episode.episode_number}`}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                ) : null}
                <span className="absolute bottom-3 left-3 rounded-md bg-[#b9f593] px-2.5 py-1 text-xs font-black text-[#111111]">
                    Episode {episode.episode_number}
                </span>
            </div>
            <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                <div>
                    <h3 className="m-0 text-lg font-black text-white">
                        {episode.title || `Episode ${episode.episode_number}`}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-neutral-400">
                        Watch this episode in the available streaming resolutions.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-neutral-300">
                    <span className="rounded-md bg-[#2b2b2b] px-2.5 py-1.5">
                        {episode.duration_minutes || 24} min
                    </span>
                    <span className="rounded-md bg-[#2b2b2b] px-2.5 py-1.5">
                        {formatDate(episode.release_date)}
                    </span>
                </div>
            </div>
        </Link>
    );
};

export default EpisodeCard;
