import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import FilmCard from "../component/filmcard";
import Loading from "../component/loading";
import Pagination from "../component/pagination";
import { getGenres } from "../service/genreService";
import { getTitles } from "../service/titleservice";
import { safeUrl } from "../utils/safeUrl";
import { extractData } from "../utils/slug";

const Home = ({ forcedType }) => {
    const location = useLocation();
    const [titles, setTitles] = useState([]);
    const [genres, setGenres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("all");
    const [genre, setGenre] = useState("all");
    const [page, setPage] = useState(1);
    const routeType = forcedType || (location.pathname === "/movies" ? "movie" : location.pathname === "/anime" ? "anime" : "all");

    useEffect(() => {
        const load = async () => {
            try {
                const [titleResponse, genreResponse] = await Promise.all([getTitles(), getGenres()]);
                setTitles(extractData(titleResponse));
                setGenres(extractData(genreResponse));
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const filtered = useMemo(() => {
        return titles.filter((title) => {
            const matchesType = routeType === "all" || title.type === routeType;
            const matchesStatus = status === "all" || title.status === status;
            const matchesQuery = title.title?.toLowerCase().includes(query.toLowerCase());
            const titleGenres = title.genres || title.Genres || [];
            const matchesGenre = genre === "all" || titleGenres.some((item) => String(item.id) === genre);
            return matchesType && matchesStatus && matchesQuery && matchesGenre;
        });
    }, [titles, routeType, status, query, genre]);

    useEffect(() => {
        setPage(1);
    }, [routeType, status, query, genre]);

    const titlesPerPage = 40;
    const totalPages = Math.ceil(filtered.length / titlesPerPage);
    const currentTitles = filtered.slice((page - 1) * titlesPerPage, page * titlesPerPage);
    const featured = filtered[0] || titles[0];
    const featuredPosterUrl = safeUrl(featured?.poster_url);

    if (loading) return <Loading />;

    return (
        <main>
            <section className="container-pad grid gap-8 py-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-stretch">
                <div className="glass-panel rounded-lg p-6 md:p-8">
                    <h1 className="max-w-3xl text-4xl font-black leading-tight text-white md:text-6xl">
                        Discover films and episodes
                    </h1>
                    <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-400">
                        Browse your WFilmID catalog, jump into the latest releases, and manage titles from one connected frontend.
                    </p>
                    <div className="mt-8 grid gap-3 md:grid-cols-[1fr_160px_180px]">
                        <input
                            className="field"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search titles"
                        />
                        <select className="field" value={status} onChange={(event) => setStatus(event.target.value)}>
                            <option value="all">All</option>
                            <option value="ongoing">Ongoing</option>
                            <option value="completed">Completed</option>
                            <option value="upcoming">Upcoming</option>
                        </select>
                        <select className="field" value={genre} onChange={(event) => setGenre(event.target.value)}>
                            <option value="all">Genres</option>
                            {genres.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link className="btn-primary" to="/manage/films">
                            Manage Library
                        </Link>
                        <Link className="btn-muted" to="/anime">
                            Latest Releases
                        </Link>
                    </div>
                </div>

                <div className="glass-panel overflow-hidden rounded-lg">
                    {featured ? (
                        <Link to={`/anime/${featured.slug}`} className="block">
                            <div className="poster-fallback relative h-full min-h-[420px]">
                                {featuredPosterUrl ? (
                                    <img src={featuredPosterUrl} alt={featured.title} className="h-full w-full object-cover" />
                                ) : null}
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-6">
                                    <p className="text-sm font-black uppercase tracking-wide text-[#b9f593]">Latest Releases</p>
                                    <h2 className="mt-2 text-3xl font-black text-white">{featured.title}</h2>
                                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-300">
                                        {featured.synopsis || "Open this title to view episodes and streaming sources."}
                                    </p>
                                </div>
                            </div>
                        </Link>
                    ) : (
                        <div className="grid min-h-[420px] place-items-center p-8 text-center text-neutral-400">
                            No titles yet. Add your first one in Manage Library.
                        </div>
                    )}
                </div>
            </section>

            <section className="container-pad pb-12">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-black text-white">Latest Releases</h2>
                        <p className="mt-1 text-sm text-neutral-500">
                            {filtered.length} titles found
                            {totalPages > 1 ? ` / page ${page} of ${totalPages}` : ""}
                        </p>
                    </div>
                </div>

                {filtered.length ? (
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
                        {currentTitles.map((film) => (
                            <FilmCard key={film.id} film={film} compact />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-lg border border-white/10 bg-[#202020] p-8 text-center text-neutral-400">
                        No titles match the current filters.
                    </div>
                )}

                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </section>
        </main>
    );
};

export default Home;
