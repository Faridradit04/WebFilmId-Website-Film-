// models/TitleGenreModel.js

import { DataTypes } from "sequelize";
import db from "../config/config.js";

import Title from "./titlesModel.js";
import Genre from "./genreModel.js";

const TitleGenre = db.define(
    "title_genres",
    {
        title_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Title,
                key: "id",
            },
        },

        genre_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Genre,
                key: "id",
            },
        },
    },
    {
        freezeTableName: true,
        timestamps: false,
        underscored: true,
    }
);

export default TitleGenre;