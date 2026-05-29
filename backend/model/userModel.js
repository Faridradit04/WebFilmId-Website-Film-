import { Sequelize,DataTypes } from "sequelize";
import db from "../config/config.js";


const User = db.define (
    "users", {
        id: {
            type:DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true,
            allowNull:false,
        },
        name: {
            type:DataTypes.STRING,
            allowNull:true,
        },
        email: {
        type:DataTypes.STRING,
        allowNull:true,
        },
        password:{
            type:DataTypes.STRING,
            allowNull:true,
        },
        role: {
            type:DataTypes.ENUM('user','admin'),
            allowNull:false,
            defaultValue:'user'
        },
        created_at: {
            type:DataTypes.DATE,
            defaultValue:DataTypes.NOW
        }

    }, {
        freezeTableName:true,
        timestamps:false
    }
)

export default User;