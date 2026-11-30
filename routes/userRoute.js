import express from "express";
import mongoose from "mongoose";
import User from "../model/User.js";

const Router = express.Router();

function validateUserId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            message: "INVALID USER ID"
        });
    }
    next();
}

Router.post("/", async (req, res, next) => {
    try {
        const { name, email, phone, age } = req.body;
        const newUser = await User.create({ name, email, phone, age });

        res.status(201).json({
            message: "User created successfully",
            user: newUser
        });
    } catch (error) {
        next(error);
    }
});

Router.get("/", async (req, res, next) => {
    try {
        const users = await User.find();
        res.status(200).json(users);
    } catch (error) {
        next(error);
    }
});

Router.get("/:id", validateUserId, async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        res.status(200).json(user);
    } catch (error) {
        next(error);
    }
});

Router.put("/:id", validateUserId, async (req, res, next) => {
    try {
        const { name, email, phone, age } = req.body;
        const updates = {};

        if (name !== undefined) updates.name = name;
        if (email !== undefined) updates.email = email;
        if (phone !== undefined) updates.phone = phone;
        if (age !== undefined) updates.age = age;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No fields provided for update"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User updated successfully",
            user: updatedUser
        });
    } catch (error) {
        next(error);
    }
});

Router.delete("/:id", validateUserId, async (req, res, next) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);
        if (!deletedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted successfully",
            user: deletedUser
        });
    } catch (error) {
        next(error);
    }
});

export default Router;