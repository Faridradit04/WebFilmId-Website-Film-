import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Loading from "../component/loading";
import { createTitle, deleteTitle, getTitles, updateTitle } from "../service/titleservice";
import { createGenre, getGenres } from "../service/genreService";
import { uploadImage } from "../service/uploadService";
import { safeUrl } from "../utils/safeUrl";
import { extractData } from "../utils/slug";

const blank = {
    title: "",
    synopsis: "",
    type: "anime",
    status: "ongoing",
    release_year: "",
    poster_url: "",
    genre_ids: [],
};

const ManageFilm = () => {
    const [titles, setTitles] = useState([]);
    const [genres, setGenres] = useState([]);
    const [form, setForm] = useState(blank);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [genreName, setGenreName] = useState("");

    const load = async () => {
        setLoading(true);
        try {
            const [titleResponse, genreResponse] = await Promise.all([getTitles(), getGenres()]);
            setTitles(extractData(titleResponse));
            setGenres(extractData(genreResponse));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const update = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

    const toggleGenre = (id) => {
        setForm((prev) => {
            const exists = prev.genre_ids.includes(id);
            return {
                ...prev,
                genre_ids: exists ? prev.genre_ids.filter((item) => item !== id) : [...prev.genre_ids, id],
            };
        });
    };

    const startEdit = (title) => {
        const selectedGenres = (title.genres || title.Genres || []).map((item) => item.id);
        setEditingId(title.id);
        setForm({
            title: title.title || "",
            synopsis: title.synopsis || "",
            type: title.type || "anime",
            status: title.status || "ongoing",
            release_year: title.release_year || "",
            poster_url: title.poster_url || "",
            genre_ids: selectedGenres,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const reset = () => {
        setEditingId(null);
        setForm(blank);
    };

    const handleUpload = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setSaving(true);
        try {
            const response = await uploadImage(file);
            setForm((prev) => ({ ...prev, poster_url: response.data.url || response.data.imageUrl || response.data.data?.url }));
        } catch (error) {
            setMessage(error.response?.data?.message || "Image upload failed.");
        } finally {
            setSaving(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setMessage("");
        const payload = {
            ...form,
            release_year: form.release_year ? Number(form.release_year) : null,
        };
        try {
            if (editingId) {
                await updateTitle(editingId, payload);
                setMessage("Title updated.");
            } else {
                await createTitle(payload);
                setMessage("Title created.");
            }
            reset();
            await load();
        } catch (error) {
            setMessage(error.response?.data?.message || "Could not save title.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Delete this title?")) return;
        await deleteTitle(id);
        await load();
    };

    const handleCreateGenre = async (event) => {
        event.preventDefault();
        if (!genreName.trim()) return;
        await createGenre({ name: genreName.trim() });
        setGenreName("");
        await load();
    };

    const stats = useMemo(() => ({
        total: titles.length,
        anime: titles.filter((item) => item.type === "anime").length,
        movies: titles.filter((item) => item.type === "movie").length,
    }), [titles]);

    if (loading) return <Loading label="Loading manager..." />;

    return (
        <main className="container-pad py-10">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-white">Manage Library</h1>
                    <p className="mt-2 text-neutral-400">Create, edit, and organize titles for WFilmID.</p>
                </div>
                <Link to="/manage/episodes" className="btn-primary">Manage Episodes</Link>
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-3">
                <Stat label="Total titles" value={stats.total} />
                <Stat label="Anime" value={stats.anime} />
                <Stat label="Movies" value={stats.movies} />
            </div>

            <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
                <section className="glass-panel rounded-lg p-5">
                    <h2 className="text-xl font-black text-white">{editingId ? "Edit title" : "New title"}</h2>
                    {message ? <p className="mt-3 rounded-lg bg-[#b9f593]/10 p-3 text-sm font-bold text-[#b9f593]">{message}</p> : null}
                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        <Field label="Title" name="title" value={form.title} onChange={update} required />
                        <label className="block text-sm font-bold text-neutral-300">
                            Synopsis
                            <textarea className="field mt-2 min-h-[120px]" name="synopsis" value={form.synopsis} onChange={update} />
                        </label>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Select label="Type" name="type" value={form.type} onChange={update} options={["anime", "movie", "series"]} />
                            <Select label="Status" name="status" value={form.status} onChange={update} options={["ongoing", "completed", "upcoming"]} />
                        </div>
                        <Field label="Release year" name="release_year" type="number" value={form.release_year} onChange={update} />
                        <Field label="Poster URL" name="poster_url" value={form.poster_url} onChange={update} />
                        <label className="block text-sm font-bold text-neutral-300">
                            Upload poster
                            <input className="field mt-2" type="file" accept="image/*" onChange={handleUpload} />
                        </label>
                        <div>
                            <p className="mb-2 text-sm font-bold text-neutral-300">Genres</p>
                            <div className="flex flex-wrap gap-2">
                                {genres.map((genre) => (
                                    <button
                                        type="button"
                                        key={genre.id}
                                        onClick={() => toggleGenre(genre.id)}
                                        className={`rounded-md px-3 py-2 text-sm font-bold ${form.genre_ids.includes(genre.id) ? "bg-[#b9f593] text-[#111111]" : "bg-[#2b2b2b] text-neutral-300"}`}
                                    >
                                        {genre.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button className="btn-primary flex-1" disabled={saving}>{saving ? "Saving..." : editingId ? "Update title" : "Create title"}</button>
                            {editingId ? <button type="button" className="btn-muted" onClick={reset}>Cancel</button> : null}
                        </div>
                    </form>
                    <form onSubmit={handleCreateGenre} className="mt-6 border-t border-white/10 pt-5">
                        <p className="mb-2 text-sm font-bold text-neutral-300">Quick add genre</p>
                        <div className="flex gap-2">
                            <input className="field" value={genreName} onChange={(event) => setGenreName(event.target.value)} placeholder="Genre name" />
                            <button className="btn-muted">Add</button>
                        </div>
                    </form>
                </section>

                <section className="glass-panel overflow-hidden rounded-lg">
                    <div className="border-b border-white/10 p-5">
                        <h2 className="text-xl font-black text-white">Titles</h2>
                    </div>
                    <div className="divide-y divide-white/10">
                        {titles.map((title) => (
                            <div key={title.id} className="grid gap-4 p-4 md:grid-cols-[72px_1fr_auto] md:items-center">
                                <div className="poster-fallback h-24 w-16 overflow-hidden rounded-md">
                                    {safeUrl(title.poster_url) ? <img src={safeUrl(title.poster_url)} alt={title.title} className="h-full w-full object-cover" /> : null}
                                </div>
                                <div>
                                    <h3 className="font-black text-white">{title.title}</h3>
                                    <p className="mt-1 text-sm text-neutral-400">{title.type} / {title.status} / {title.release_year || "no year"}</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Link className="btn-muted" to={`/anime/${title.slug}`}>View</Link>
                                    <button className="btn-muted" onClick={() => startEdit(title)}>Edit</button>
                                    <button className="btn-muted" onClick={() => handleDelete(title.id)}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
};

const Stat = ({ label, value }) => (
    <div className="rounded-lg border border-white/10 bg-[#202020] p-4">
        <p className="text-sm font-bold text-neutral-500">{label}</p>
        <p className="mt-1 text-3xl font-black text-white">{value}</p>
    </div>
);

const Field = ({ label, ...props }) => (
    <label className="block text-sm font-bold text-neutral-300">
        {label}
        <input className="field mt-2" {...props} />
    </label>
);

const Select = ({ label, options, ...props }) => (
    <label className="block text-sm font-bold text-neutral-300">
        {label}
        <select className="field mt-2" {...props}>
            {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
    </label>
);

export default ManageFilm;
