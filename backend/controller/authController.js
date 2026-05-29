import User from "../model/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import {
    handleControllerError,
    sanitizeText,
} from "../utils/security.js";

dotenv.config();
const generateAccessToken=(user)=> {
    return jwt.sign(
        {
            id:user.id,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn:'15m'
        }
    );
}

const generateRefreshToken = (user)=> {
    return jwt.sign(
        {
            id: user.id,
            email:user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn:'24h'
        }
    )
}

 const register = async (req,res)=> {
    try {
        const name = sanitizeText(req.body.name, 120);
        const email = sanitizeText(req.body.email, 254).toLowerCase();
        const password = String(req.body.password || "");

        if(!name || !email || !password) {
            return res.status(400).json ( {
                success:false,
                message: 'All Fields are required'
            })
        }
         const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
         if (!emailRegex.test(email)) {
            return res.status(400).json ( {
                success:false,
                message:'Invalid Email format'
            })
         }
         if(password.length < 6) {
            return res.status(400).json ( {
                success:false,
                message: " Password Must be at least 6 characters"
            })
         }
         const existingUser = await User.findOne ({
            where: {
                email 
            }
         });
         if(existingUser) {
            return res.status(400).json ( {
                success:false,
                message:"User already exists"
            });
         }
         const hashedPassword = await bcrypt.hash(password, 10);
         const newUser= await User.create( {
            name,
            email,
            password: hashedPassword
         });
         res.status(201).json ( {
            success:true,
            message: 'user registered successfully',
            user: {
                id : newUser.id,
                name:newUser.name,
                email: newUser.email,
                role: newUser.role,
            }
         });

    }
    catch(error){
        handleControllerError(res, error);
    }
};

 const login = async (req,res) => {
try {
    const email = sanitizeText(req.body.email, 254).toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) {
        return res.status(400).json ( {
            success:false,
            message: "Email and password are required"
        })
    }
    const user= await User.findOne({
        where: {email} 
    });
    if(!user) {
        return res.status(401).json({
            success: false,
            message: "Email or password is invalid"
        })
    }
    const isPasswordMatch = await bcrypt.compare(password,user.password);
    if(!isPasswordMatch) {
        return res.status(401).json({
            success: false,
            message: "Email or password is invalid"
        });
    }
    const accessToken = generateAccessToken(user);
    const refresh_token = generateRefreshToken(user);
    await User.update(
            {
                refresh_token
            },
            {
                where: {
                    id: user.id
                }
            }
        );

        // COOKIE
        res.cookie('refresh_token', refresh_token, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 24 * 60 * 60 * 1000
        });

        res.json({
            success: true,
            accessToken,

            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone_number: user.phone_number
            }
        });

    } 
catch (error) {
        handleControllerError(res, error);
    }
};

 const logout = async (req,res) => {
 try {

        const authHeader = req.headers['authorization'];

        if (
            !authHeader ||
            !authHeader.startsWith('Bearer ')
        ) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // FIND USER
        const user = await User.findOne({
            where: {
                id: decoded.id
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // REMOVE REFRESH TOKEN
        await User.update(
            {
                refresh_token: null
            },
            {
                where: {
                    id: user.id
                }
            }
        );

        // CLEAR COOKIE
        res.clearCookie('refresh_token');

        res.json({
            success: true,
            message: 'Logout successful'
        });

    } catch (error) {

        handleControllerError(res, error);
    }
};
const getProfile = async (req,res) => {
    try {
        const user = await User.findByPk (req.user.id);
        if (!user) {
            return res.status (404).json ( {
                success:false,
                message:"User not found"
            })
        }
        const userJson=user.toJSON();
        delete userJson.password;
        res.json({
            success:true,
            data: {
                ...userJson,
            }
        })
    }
    catch(error) {
        handleControllerError(res, error);
    }
}


export {
    register,
    login,
    logout,
    getProfile
}
