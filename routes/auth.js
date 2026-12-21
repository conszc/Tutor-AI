
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

router.post("/signup", async (req, res) => {
    try {
        const { username, email, password } = req.body || {};

        console.log("Signup request received:", {
            username: Boolean(username),
            email: Boolean(email),
            password: Boolean(password)
        });

        console.log("Content-Type:", req.headers["content-type"]);

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Backend: Please fill in all fields."
            });
        }

         if (username.trim().length < 3) {
            return res.status(400).json({
                message: "Username must be at least 3 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();


         if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        const existingUser = await User.findOne({ 
            email: normalizedEmail 
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = new User({
            username: username.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: "Account created successfully!",
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email
            }
        });

    } catch (error) {
        console.error("Signup error:", error.message);

        res.status(500).json({
            message: "Something went wrong during signup."
        });
    }
});



router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({
            message: "Login successful!",
            token: token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error("SIGNUP ERROR:", error.name);
        console.error("ERROR MESSAGE:", error.message);
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Something went wrong during login."
        });
    }
});



export default router;
