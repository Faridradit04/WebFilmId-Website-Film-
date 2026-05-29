// models/DownloadLinkModel.js

import { DataTypes } from "sequelize";
import db from "../config/config.js";

import Episode from "./episodeModel.js";

const DownloadLink = db.define(
    "download_links",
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

        download_url: {
            type: DataTypes.TEXT,
            allowNull: false,
        },

        provider: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        file_size: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        freezeTableName: true,
        timestamps: true,
        underscored: true,
    }
);

export default DownloadLink;