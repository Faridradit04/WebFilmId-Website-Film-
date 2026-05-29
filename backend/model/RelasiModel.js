// model/RelasiModel.js

import Title from "./titlesModel.js";
import Genre from "./genreModel.js";
import TitleGenre from "./titlegenreModel.js";
import Episode from "./episodeModel.js";
import VideoSource from "./videosourcesModel.js";
import DownloadLink from "./downloadLinkModel.js";


// =====================================
// RELATION
// =====================================

// TITLE ↔ GENRE
Title.belongsToMany(Genre, {
    through: TitleGenre,
    foreignKey: "title_id",
});

Genre.belongsToMany(Title, {
    through: TitleGenre,
    foreignKey: "genre_id",
});


// TITLE → EPISODE

Title.hasMany(Episode, {
    foreignKey: "title_id",
    as: "episodes",
});

Episode.belongsTo(Title, {
    foreignKey: "title_id",
    as: "anime",
});


// EPISODE → VIDEO SOURCE
Episode.hasMany(VideoSource, {
    foreignKey: "episode_id",
});

VideoSource.belongsTo(Episode, {
    foreignKey: "episode_id",
});


// EPISODE → DOWNLOAD LINK
Episode.hasMany(DownloadLink, {
    foreignKey: "episode_id",
});

DownloadLink.belongsTo(Episode, {
    foreignKey: "episode_id",
});


// =====================================
// EXPORT
// =====================================

export {
    Title,
    Genre,
    TitleGenre,
    Episode,
    VideoSource,
    DownloadLink,
};