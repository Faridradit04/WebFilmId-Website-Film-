import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Loading from "../component/loading";
import { createDownloadLink } from "../service/downloadlinkservice";
import { createEpisode, deleteEpisode, getEpisodes, updateEpisode } from "../service/episodeService";
import { getTitles } from "../service/titleservice";
import { uploadImage } from "../service/uploadService";
import { createVideoSource } from "../service/videosourceservice";
import { safeUrl } from "../utils/safeUrl";
import { extractData, formatDate } from "../utils/slug";

const episodeBlank = {
    title_id: "",
    episode_number: "",
    title: "",
    thumbnail_url: "",
    duration_minutes: "",
    release_date: "",
};

const ManageEpisode = () => {
    const [titles, setTitles] = useState([]);
    const [episodes, setEpisodes] = useState([]);
    const [form, setForm] = useState(episodeBlank);
    const [editingId, setEditingId] = useState(null);
    const [selectedEpisode, setSelectedEpisode] = useState("");
    const [source, setSource] = useState({ episode_id: "", resolution: "720p", video_url: "", server_name: "", format: "mp4" });
    const [download, setDownload] = useState({ episode_id: "", resolution: "720p", download_url: "", provider: "", file_size: "" });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const load = async () => {
        setLoading(true);
        try {
            const [titleResponse, episodeResponse] = await Promise.all([getTitles(), getEpisodes()]);
            setTitles(extractData(titleResponse));
            const items = extractData(episodeResponse);
            setEpisodes(items);
            const first = items[0]?.id || "";
            setSelectedEpisode((prev) => prev || first);
            setSource((prev) => ({ ...prev, episode_id: prev.episode_id || first }));
            setDownload((prev) => ({ ...prev, episode_id: prev.episode_id || first }));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const update = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
    const updateSource = (event) => setSource((prev) => ({ ...prev, [event.target.name]: event.target.value }));
    const updateDownload = (event) => setDownload((prev) => ({ ...prev, [event.target.name]: event.target.value }));

    const reset = () => {
        setEditingId(null);
        setForm(episodeBlank);
    };

    const startEdit = (episode) => {
        setEditingId(episode.id);
        setForm({
            title_id: episode.title_id || episode.anime?.id || "",
            episode_number: episode.episode_number || "",
            title: episode.title || "",
            thumbnail_url: episode.thumbnail_url || "",
            duration_minutes: episode.duration_minutes || "",
            release_date: episode.release_date || "",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleUpload = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setSaving(true);
        try {
            const response = await uploadImage(file);
            setForm((prev) => ({ ...prev, thumbnail_url: response.data.url || response.data.imageUrl || response.data.data?.url }));
        } catch (error) {
            setMessage(error.response?.data?.message || "Thumbnail upload failed.");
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
            title_id: Number(form.title_id),
            episode_number: Number(form.episode_number),
            duration_minutes: form.duration_minutes ? Number(form.duration_minutes) : null,
            release_date: form.release_date || null,
        };
        try {
            if (editingId) {
                await updateEpisode(editingId, payload);
                setMessage("Episode updated.");
            } else {
                await createEpisode(payload);
                setMessage("Episode created.");
            }
            reset();
            await load();
        } catch (error) {
            setMessage(error.response?.data?.message || "Could not save episode.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Delete this episode?")) return;
        await deleteEpisode(id);
        await load();
    };

    const handleSourceSubmit = async (event) => {
        event.preventDefault();
        await createVideoSource({ ...source, episode_id: Number(source.episode_id) });
        setMessage("Video source added.");
        setSource((prev) => ({ ...prev, video_url: "", server_name: "" }));
        await load();
    };

    const handleDownloadSubmit = async (event) => {
        event.preventDefault();
        await createDownloadLink({ ...download, episode_id: Number(download.episode_id) });
        setMessage("Download link added.");
        setDownload((prev) => ({ ...prev, download_url: "", provider: "", file_size: "" }));
        await load();
    };

    const selected = useMemo(() => episodes.find((episode) => String(episode.id) === String(selectedEpisode)), [episodes, selectedEpisode]);

    if (loading) return <Loading label="Loading episodes..." />;

    return (
        <main className="container-pad py-10">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-white">Manage Episodes</h1>
                    <p className="mt-2 text-neutral-400">Add episodes, streaming sources, and download links.</p>
                </div>
                <Link to="/manage/films" className="btn-muted">Back to titles</Link>
            </div>

            {message ? <p className="mb-6 rounded-lg bg-[#b9f593]/10 p-3 text-sm font-bold text-[#b9f593]">{message}</p> : null}

            <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
                <section className="glass-panel rounded-lg p-5">
                    <h2 className="text-xl font-black text-white">{editingId ? "Edit episode" : "New episode"}</h2>
                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        <label className="block text-sm font-bold text-neutral-300">
                            Title
                            <select className="field mt-2" name="title_id" value={form.title_id} onChange={update} required>
                                <option value="">Select title</option>
                                {titles.map((title) => <option key={title.id} value={title.id}>{title.title}</option>)}
                            </select>
                        </label>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field label="Episode number" name="episode_number" type="number" value={form.episode_number} onChange={update} required />
                            <Field label="Duration minutes" name="duration_minutes" type="number" value={form.duration_minutes} onChange={update} />
                        </div>
                        <Field label="Episode title" name="title" value={form.title} onChange={update} />
                        <Field label="Release date" name="release_date" type="date" value={form.release_date} onChange={update} />
                        <Field label="Thumbnail URL" name="thumbnail_url" value={form.thumbnail_url} onChange={update} />
                        <label className="block text-sm font-bold text-neutral-300">
                            Upload thumbnail
                            <input className="field mt-2" type="file" accept="image/*" onChange={handleUpload} />
                        </label>
                        <div className="flex gap-2">
                            <button className="btn-primary flex-1" disabled={saving}>{saving ? "Saving..." : editingId ? "Update episode" : "Create episode"}</button>
                            {editingId ? <button type="button" className="btn-muted" onClick={reset}>Cancel</button> : null}
                        </div>
                    </form>
                </section>

                <section className="glass-panel overflow-hidden rounded-lg">
                    <div className="border-b border-white/10 p-5">
                        <h2 className="text-xl font-black text-white">Episodes</h2>
                    </div>
                    <div className="divide-y divide-white/10">
                        {episodes.map((episode) => (
                            <div key={episode.id} className="grid gap-4 p-4 lg:grid-cols-[1fr_auto] lg:items-center">
                                <div>
                                    <h3 className="font-black text-white">{episode.anime?.title || episode.Title?.title || "Untitled"} - Episode {episode.episode_number}</h3>
                                    <p className="mt-1 text-sm text-neutral-400">{episode.title || "No episode title"} / {formatDate(episode.release_date)}</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button className="btn-muted" onClick={() => setSelectedEpisode(episode.id)}>Sources</button>
                                    <button className="btn-muted" onClick={() => startEdit(episode)}>Edit</button>
                                    <button className="btn-muted" onClick={() => handleDelete(episode.id)}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <section className="mt-6 grid gap-6 lg:grid-cols-2">
                <form onSubmit={handleSourceSubmit} className="glass-panel rounded-lg p-5">
                    <h2 className="text-xl font-black text-white">Add video source</h2>
                    <SourceEpisodeSelect value={source.episode_id} episodes={episodes} onChange={updateSource} name="episode_id" />
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <Select name="resolution" value={source.resolution} onChange={updateSource} options={["360p", "480p", "720p", "1080p", "4k"]} />
                        <Select name="format" value={source.format} onChange={updateSource} options={["mp4", "m3u8", "embed"]} />
                    </div>
                    <Field label="Video URL" name="video_url" value={source.video_url} onChange={updateSource} required />
                    <Field label="Server name" name="server_name" value={source.server_name} onChange={updateSource} />
                    <button className="btn-primary mt-4">Add source</button>
                </form>

                <form onSubmit={handleDownloadSubmit} className="glass-panel rounded-lg p-5">
                    <h2 className="text-xl font-black text-white">Add download link</h2>
                    <SourceEpisodeSelect value={download.episode_id} episodes={episodes} onChange={updateDownload} name="episode_id" />
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <Select name="resolution" value={download.resolution} onChange={updateDownload} options={["360p", "480p", "720p", "1080p", "4k"]} />
                        <Field label="File size" name="file_size" value={download.file_size} onChange={updateDownload} />
                    </div>
                    <Field label="Download URL" name="download_url" value={download.download_url} onChange={updateDownload} required />
                    <Field label="Provider" name="provider" value={download.provider} onChange={updateDownload} />
                    <button className="btn-primary mt-4">Add download</button>
                </form>
            </section>

            {selected ? (
                <section className="glass-panel mt-6 rounded-lg p-5">
                    <h2 className="text-xl font-black text-white">Selected episode sources</h2>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <InfoList title="Video sources" items={selected.video_sources || selected.VideoSources || []} field="video_url" />
                        <InfoList title="Download links" items={selected.download_links || selected.DownloadLinks || []} field="download_url" />
                    </div>
                </section>
            ) : null}
        </main>
    );
};

const Field = ({ label, ...props }) => (
    <label className="mt-4 block text-sm font-bold text-neutral-300">
        {label}
        <input className="field mt-2" {...props} />
    </label>
);

const Select = ({ options, ...props }) => (
    <select className="field" {...props}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
);

const SourceEpisodeSelect = ({ episodes, ...props }) => (
    <label className="mt-4 block text-sm font-bold text-neutral-300">
        Episode
        <select className="field mt-2" {...props}>
            <option value="">Select episode</option>
            {episodes.map((episode) => (
                <option key={episode.id} value={episode.id}>
                    Episode {episode.episode_number} - {episode.title || episode.anime?.title || "Untitled"}
                </option>
            ))}
        </select>
    </label>
);

const InfoList = ({ title, items, field }) => (
    <div className="rounded-lg bg-[#191919] p-4">
        <h3 className="font-black text-white">{title}</h3>
        {items.length ? (
            <div className="mt-3 space-y-2">
                {items.map((item) => {
                    const itemUrl = safeUrl(item[field]);
                    if (!itemUrl) return null;
                    return (
                    <a key={item.id} href={itemUrl} target="_blank" rel="noreferrer" className="block truncate rounded-md bg-[#262626] px-3 py-2 text-sm font-semibold text-neutral-300 hover:text-[#b9f593]">
                        {item.resolution} / {item.server_name || item.provider || item.format || "source"}
                    </a>
                );
                })}
            </div>
        ) : (
            <p className="mt-3 text-sm text-neutral-500">No records yet.</p>
        )}
    </div>
);

export default ManageEpisode;
