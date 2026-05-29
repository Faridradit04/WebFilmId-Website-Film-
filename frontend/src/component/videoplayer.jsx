import React from "react";
import { safeUrl } from "../utils/safeUrl";

const VideoPlayer = ({ source }) => {
    const videoUrl = safeUrl(source?.video_url);

    if (!videoUrl) {
        return (
            <div className="grid aspect-video place-items-center rounded-lg border border-white/10 bg-[#1c1c1c] text-center text-neutral-400">
                <div>
                    <p className="text-lg font-black text-white">No video source yet</p>
                    <p className="mt-2 text-sm">Add a video source from the episode manager.</p>
                </div>
            </div>
        );
    }

    if (source.format === "embed") {
        return (
            <iframe
                title={source.server_name || "WFilmID video"}
                src={videoUrl}
                className="aspect-video w-full rounded-lg border border-white/10 bg-black"
                allowFullScreen
            />
        );
    }

    return (
        <video
            className="aspect-video w-full rounded-lg border border-white/10 bg-black"
            src={videoUrl}
            controls
            playsInline
        />
    );
};

export default VideoPlayer;
