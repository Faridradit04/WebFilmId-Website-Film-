import bcrypt from "bcrypt";
import db from "./config/config.js";
import "./model/RelasiModel.js";
import User from "./model/userModel.js";
import {
    DownloadLink,
    Episode,
    Genre,
    Title,
    VideoSource,
} from "./model/RelasiModel.js";

const posters = {
    solo: "https://picsum.photos/seed/wfilmid-solo/600/900",
    sakura: "https://picsum.photos/seed/wfilmid-sakura/600/900",
    city: "https://picsum.photos/seed/wfilmid-city/600/900",
};

const thumbnails = {
    solo1: "https://picsum.photos/seed/wfilmid-solo-episode-1/900/506",
    solo2: "https://picsum.photos/seed/wfilmid-solo-episode-2/900/506",
    sakura1: "https://picsum.photos/seed/wfilmid-sakura-episode-1/900/506",
    city1: "https://picsum.photos/seed/wfilmid-city-episode-1/900/506",
};

const sampleVideo = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const genreNames = ["Action", "Fantasy", "Drama", "Mystery", "Adventure", "Sci-Fi"];

const titleSeeds = [
    {
        title: "Solo Leveling S2",
        slug: "solo-leveling-s2",
        synopsis:
            "Sung Jinwoo faces deeper gates and stronger enemies while his new power draws attention from every side.",
        type: "anime",
        status: "ongoing",
        release_year: 2025,
        poster_url: posters.solo,
        genres: ["Action", "Fantasy", "Adventure"],
        episodes: [
            {
                episode_number: 1,
                title: "A New Gate Opens",
                thumbnail_url: thumbnails.solo1,
                duration_minutes: 24,
                release_date: "2025-01-08",
            },
            {
                episode_number: 2,
                title: "Hunter's Shadow",
                thumbnail_url: thumbnails.solo2,
                duration_minutes: 24,
                release_date: "2025-01-15",
            },
        ],
    },
    {
        title: "Sakura Rail",
        slug: "sakura-rail",
        synopsis:
            "A quiet railway town becomes the center of an unusual mystery after a student finds a letter from the future.",
        type: "series",
        status: "completed",
        release_year: 2024,
        poster_url: posters.sakura,
        genres: ["Drama", "Mystery"],
        episodes: [
            {
                episode_number: 1,
                title: "The Last Train",
                thumbnail_url: thumbnails.sakura1,
                duration_minutes: 42,
                release_date: "2024-09-12",
            },
        ],
    },
    {
        title: "City of Neon Rain",
        slug: "city-of-neon-rain",
        synopsis:
            "A courier and a detective cross paths in a rain-soaked future city where every delivery carries a secret.",
        type: "movie",
        status: "completed",
        release_year: 2023,
        poster_url: posters.city,
        genres: ["Sci-Fi", "Mystery", "Action"],
        episodes: [
            {
                episode_number: 1,
                title: "Full Movie",
                thumbnail_url: thumbnails.city1,
                duration_minutes: 108,
                release_date: "2023-11-03",
            },
        ],
    },
];

const generatedTitleSeeds = Array.from({ length: 100 }, (_, index) => {
    const number = index + 1;
    const padded = String(number).padStart(3, "0");
    const type = number % 5 === 0 ? "movie" : number % 3 === 0 ? "series" : "anime";
    const status = number % 4 === 0 ? "completed" : number % 7 === 0 ? "upcoming" : "ongoing";
    const genreSets = [
        ["Action", "Fantasy"],
        ["Drama", "Mystery"],
        ["Adventure", "Sci-Fi"],
        ["Action", "Adventure"],
        ["Fantasy", "Drama"],
    ];

    return {
        title: `WFilmID Archive ${padded}`,
        slug: `wfilmid-archive-${padded}`,
        synopsis:
            "A curated sample title for testing catalog density, pagination, filters, detail pages, and episode playback flows.",
        type,
        status,
        release_year: 2020 + (number % 6),
        poster_url: `https://picsum.photos/seed/wfilmid-archive-${padded}/600/900`,
        genres: genreSets[index % genreSets.length],
        episodes: [
            {
                episode_number: 1,
                title: type === "movie" ? "Full Movie" : "Episode 1",
                thumbnail_url: `https://picsum.photos/seed/wfilmid-archive-${padded}-episode-1/900/506`,
                duration_minutes: type === "movie" ? 96 + (number % 30) : 22 + (number % 8),
                release_date: `${2020 + (number % 6)}-${String((number % 12) + 1).padStart(2, "0")}-15`,
            },
        ],
    };
});

const upsertUser = async () => {
    const password = await bcrypt.hash("admin123", 10);
    const [admin] = await User.findOrCreate({
        where: { email: "admin@wfilmid.test" },
        defaults: {
            name: "WFilmID Admin",
            email: "admin@wfilmid.test",
            password,
            role: "admin",
        },
    });

    await admin.update({
        name: "WFilmID Admin",
        password,
        role: "admin",
    });

    await User.findOrCreate({
        where: { email: "user@wfilmid.test" },
        defaults: {
            name: "WFilmID User",
            email: "user@wfilmid.test",
            password: await bcrypt.hash("user123", 10),
            role: "user",
        },
    });
};

const seed = async () => {
    await db.authenticate();
    await db.sync();
    await upsertUser();

    const genreMap = new Map();
    for (const name of genreNames) {
        const [genre] = await Genre.findOrCreate({ where: { name } });
        genreMap.set(name, genre);
    }

    for (const item of [...titleSeeds, ...generatedTitleSeeds]) {
        const { genres, episodes, ...titleDefaults } = item;
        const [title] = await Title.findOrCreate({
            where: { slug: item.slug },
            defaults: titleDefaults,
        });

        await title.update({
            title: item.title,
            synopsis: item.synopsis,
            type: item.type,
            status: item.status,
            release_year: item.release_year,
            poster_url: item.poster_url,
        });

        await title.setGenres(genres.map((name) => genreMap.get(name)));

        for (const episodeSeed of episodes) {
            const episodeSlug = `${item.slug}-episode-${episodeSeed.episode_number}`;
            const [episode] = await Episode.findOrCreate({
                where: {
                    title_id: title.id,
                    episode_number: episodeSeed.episode_number,
                },
                defaults: {
                    ...episodeSeed,
                    title_id: title.id,
                    slug: episodeSlug,
                },
            });

            await episode.update({
                ...episodeSeed,
                title_id: title.id,
                slug: episodeSlug,
            });

            const [source] = await VideoSource.findOrCreate({
                where: {
                    episode_id: episode.id,
                    resolution: "720p",
                },
                defaults: {
                    episode_id: episode.id,
                    resolution: "720p",
                    video_url: sampleVideo,
                    server_name: "Sample Server",
                    format: "mp4",
                },
            });

            await source.update({
                video_url: sampleVideo,
                server_name: "Sample Server",
                format: "mp4",
            });

            const [download] = await DownloadLink.findOrCreate({
                where: {
                    episode_id: episode.id,
                    resolution: "720p",
                },
                defaults: {
                    episode_id: episode.id,
                    resolution: "720p",
                    download_url: sampleVideo,
                    provider: "Sample CDN",
                    file_size: "24 MB",
                },
            });

            await download.update({
                download_url: sampleVideo,
                provider: "Sample CDN",
                file_size: "24 MB",
            });
        }
    }

    console.log("Seed complete");
    console.log("Admin: admin@wfilmid.test / admin123");
    console.log("User: user@wfilmid.test / user123");
};

seed()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await db.close();
    });
