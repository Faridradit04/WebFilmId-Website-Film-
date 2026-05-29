// models/VideoSourceModel.js

import { DataTypes } from "sequelize";
import db from "../config/config.js";

import Episode from "./episodeModel.js";

const VideoSource = db.define(
    "video_sources",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
        },

        episode_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Episode,
                key: "id",
            },
        },

        resolution: {
            type: DataTypes.ENUM(
                "360p",
                "480p",
                "720p",
                "1080p",
                "4k"
            ),
            allowNull: false,
        },

        video_url: {
            type: DataTypes.TEXT,
            allowNull: false,
        },

        server_name: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        format: {
            type: DataTypes.ENUM("mp4", "m3u8", "embed"),
            allowNull: false,
            defaultValue: "mp4",
        },
    },
    {
        freezeTableName: true,
        timestamps: true,
        underscored: true,
    }
);

export default VideoSource;