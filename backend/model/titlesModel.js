import { DataTypes } from "sequelize";
import db from "../config/config.js";

const Title = db.define(
    "titles",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
        },

        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        slug: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },

        synopsis: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        type: {
            type: DataTypes.ENUM("anime", "movie", "series"),
            allowNull: false,
        },

        status: {
            type: DataTypes.ENUM("ongoing", "completed", "upcoming"),
            allowNull: false,
            defaultValue: "ongoing",
        },

        release_year: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },

        poster_url: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    },
    {
        freezeTableName: true,
        timestamps: true,
        underscored: true,
    }
);

export default Title;