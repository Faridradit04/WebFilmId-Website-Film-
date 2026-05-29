import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loading from "../component/loading";
import VideoPlayer from "../component/videoplayer";
import { getDownloadLinksByEpisode } from "../service/downloadlinkservice";
import { getEpisodeById } from "../service/episodeService";
import { getVideoSourceByEpisode } from "../service/videosourceservice";
import { safeUrl } from "../utils/safeUrl";
import { extractData, formatDate } from "../utils/slug";

const WatchEpisode = () => {
    const { slug, episodeId } = useParams();
    const [episode, setEpisode] = useState(null);
    const [sources, setSources] = useState([]);
    const [downloads, setDownloads] = useState([]);
    const [selectedSourceId, setSelectedSourceId] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [episodeResponse, sourceResponse, downloadResponse] = await Promise.all([
                    getEpisodeById(episodeId),
                    getVideoSourceByEpisode(episodeId),
                    getDownloadLinksByEpisode(episodeId),
                ]);
                const episodeData = episodeResponse.data.data;
                const sourceData = extractData(sourceResponse);
                setEpisode(episodeData);
                setSources(sourceData);
                setDownloads(extractData(downloadResponse));
                setSelectedSourceId(sourceData[0]?.id || "");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [episodeId]);

    const selectedSource = useMemo(
        () => sources.find((source) => String(source.id) === String(selectedSourceId)) || sources[0],
        [sources, selectedSourceId]
    );

    if (loading) return <Loading label="Loading episode..." />;

    if (!episode) {
        return (
            <main className="container-pad py-12">
                <div className="rounded-lg border border-white/10 bg-[#202020] p-8 text-center text-neutral-400">
                    Episode not found.
                </div>
            </main>
        );
    }

    return (
        <main className="container-pad py-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <Link to={`/anime/${slug}`} className="btn-muted">Back to detail</Link>
                <div className="flex flex-wrap gap-2">
                    {sources.map((source) => (
                        <button
                            key={source.id}
                            onClick={() => setSelectedSourceId(source.id)}
                            className={`rounded-md px-3 py-2 text-sm font-black ${String(selectedSource?.id) === String(source.id) ? "bg-[#b9f593] text-[#111111]" : "bg-[#262626] text-neutral-300"}`}
                        >
                            {source.resolution}
                        </button>
                    ))}
                </div>
            </div>

            <VideoPlayer source={selectedSource} />

            <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="glass-panel rounded-lg p-5">
                    <p className="text-sm font-black uppercase tracking-wide text-[#b9f593]">Episode {episode.episode_number}</p>
                    <h1 className="mt-2 text-3xl font-black text-white">{episode.title || episode.anime?.title || "Untitled episode"}</h1>
                    <p className="mt-3 text-sm text-neutral-400">
                        Released {formatDate(episode.release_date)} / {episode.duration_minutes || 24} minutes
                    </p>
                </div>

                <aside className="glass-panel rounded-lg p-5">
                    <h2 className="text-xl font-black text-white">Download</h2>
                    <div className="mt-4 space-y-2">
                        {downloads.length ? downloads.map((item) => {
                            const downloadUrl = safeUrl(item.download_url);
                            if (!downloadUrl) return null;
                            return (
                            <a
                                key={item.id}
                                href={downloadUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-between rounded-md bg-[#262626] px-3 py-2 text-sm font-bold text-neutral-300 hover:text-[#b9f593]"
                            >
                                <span>{item.resolution} {item.provider ? `/ ${item.provider}` : ""}</span>
                                <span>{item.file_size || "Open"}</span>
                            </a>
                        );
                        }) : (
                            <p className="text-sm text-neutral-500">No download links yet.</p>
                        )}
                    </div>
                </aside>
            </section>
        </main>
    );
};

export default WatchEpisode;
