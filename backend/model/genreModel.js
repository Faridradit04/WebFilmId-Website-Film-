// models/GenreModel.js

import { DataTypes } from "sequelize";
import db from "../config/config.js";

const Genre = db.define(
    "genres",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
        },

        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
    },
    {
        freezeTableName: true,
        timestamps: true,
        underscored: true,
    }
);

export default Genre;