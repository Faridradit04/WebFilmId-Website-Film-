// models/EpisodeModel.js

import { DataTypes } from "sequelize";
import db from "../config/config.js";

import Title from "./titlesModel.js";

const Episode = db.define(
    "episodes",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
        },

        title_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Title,
                key: "id",
            },
        },

        episode_number: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },

        title: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        slug: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        thumbnail_url: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        duration_minutes: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },

        release_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
    },
    {
        freezeTableName: true,
        timestamps: true,
        underscored: true,
    }
);

export default Episode;