import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EpisodeCard from "../component/episodecard";
import Loading from "../component/loading";
import Pagination from "../component/pagination";
import { getTitleBySlug } from "../service/titleservice";
import { safeUrl } from "../utils/safeUrl";
import { formatDate } from "../utils/slug";

const DetailFilm = () => {
    const { slug } = useParams();
    const [film, setFilm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [episodePage, setEpisodePage] = useState(1);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const response = await getTitleBySlug(slug);
                setFilm(response.data.data);
            } catch (error) {
                console.error(error);
                setFilm(null);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [slug]);

    useEffect(() => {
        setEpisodePage(1);
    }, [slug]);

    if (loading) return <Loading label="Loading title..." />;

    if (!film) {
        return (
            <main className="container-pad py-12">
                <div className="rounded-lg border border-white/10 bg-[#202020] p-8 text-center text-neutral-400">
                    Film tidak ditemukan.
                </div>
            </main>
        );
    }

    const genres = film.genres || film.Genres || [];
    const episodes = [...(film.episodes || film.Episodes || [])].sort(
        (a, b) => Number(a.episode_number) - Number(b.episode_number)
    );
    const episodesPerPage = 8;
    const totalEpisodePages = Math.ceil(episodes.length / episodesPerPage);
    const currentEpisodes = episodes.slice(
        (episodePage - 1) * episodesPerPage,
        episodePage * episodesPerPage
    );
    const posterUrl = safeUrl(film.poster_url);

    return (
        <main>
            <section className="container-pad grid gap-8 py-10 lg:grid-cols-[320px_1fr]">
                <div className="poster-fallback overflow-hidden rounded-lg border border-white/10 bg-[#202020]">
                    {posterUrl ? <img src={posterUrl} alt={film.title} className="aspect-[2/3] w-full object-cover" /> : null}
                </div>
                <div className="glass-panel rounded-lg p-6 md:p-8">
                    <div className="mb-4 flex flex-wrap gap-2">
                        <span className="rounded-md bg-[#b9f593] px-3 py-1.5 text-xs font-black uppercase tracking-wide text-[#111111]">{film.type}</span>
                        <span className="rounded-md bg-[#292929] px-3 py-1.5 text-xs font-black uppercase tracking-wide text-neutral-300">{film.status}</span>
                    </div>
                    <h1 className="text-4xl font-black leading-tight text-white md:text-6xl">{film.title}</h1>
                    <p className="mt-5 max-w-4xl text-base leading-8 text-neutral-300">{film.synopsis || "Belum ada sinopsis."}</p>
                    <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <Info label="Release" value={film.release_year || "-"} />
                        <Info label="Episodes" value={episodes.length} />
                        <Info label="Created" value={formatDate(film.created_at)} />
                        <Info label="Slug" value={film.slug} />
                    </div>
                    <div className="mt-8">
                        <h2 className="text-xl font-black text-white">Genres</h2>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {genres.length ? genres.map((genre) => (
                                <span key={genre.id} className="rounded-md bg-[#292929] px-3 py-2 text-sm font-bold text-neutral-300">{genre.name}</span>
                            )) : <span className="text-sm text-neutral-500">Genre belum tersedia.</span>}
                        </div>
                    </div>
                    {episodes[0] ? (
                        <Link to={`/anime/${film.slug}/episode/${episodes[0].id}`} className="btn-primary mt-8">
                            Watch first episode
                        </Link>
                    ) : null}
                </div>
            </section>

            <section className="container-pad pb-12">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-black text-white">List Episode</h2>
                        <p className="mt-1 text-sm text-neutral-500">
                            {episodes.length} episodes available
                            {totalEpisodePages > 1 ? ` / page ${episodePage} of ${totalEpisodePages}` : ""}
                        </p>
                    </div>
                </div>
                <div className="grid gap-4 lg:grid-cols-2">
                    {currentEpisodes.length ? currentEpisodes.map((episode) => (
                        <EpisodeCard key={episode.id} episode={episode} animeSlug={film.slug} />
                    )) : (
                        <div className="rounded-lg border border-white/10 bg-[#202020] p-8 text-center text-neutral-400 lg:col-span-2">
                            Episode belum tersedia.
                        </div>
                    )}
                </div>

                <Pagination page={episodePage} totalPages={totalEpisodePages} onPageChange={setEpisodePage} />
            </section>
        </main>
    );
};

const Info = ({ label, value }) => (
    <div className="rounded-lg bg-[#191919] p-4">
        <p className="text-xs font-black uppercase tracking-wide text-neutral-500">{label}</p>
        <p className="mt-2 break-words text-lg font-black text-white">{value}</p>
    </div>
);

export default DetailFilm;
