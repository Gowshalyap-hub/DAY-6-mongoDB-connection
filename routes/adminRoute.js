import express from "express";
import mongoose from "mongoose";
import Admin from "../model/Admin.js";

const Router = express.Router();

function validateAdminId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            message: "INVALID ADMIN ID"
        });
    }
    next();
}

// POST - create admin.
Router.post("/", async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const newAdmin = await Admin.create({ 
            name, email, password 
        });
        
        res.status(201).json({ 
            message: "Admin created successfully", 
            admin: newAdmin 
        });
    } catch (error) {
        next(error);
    }
});

// GET - get all admins
Router.get("/", async (req, res, next) => {
    try {
        const admins = await Admin.find().select("-password");
        res.status(200).json(admins);
    } catch (error) {
        next(error);
    }
});

// GET - get admin by id
Router.get("/:id", validateAdminId, async (req, res, next) => {
    try {
        const admin = await Admin.findById(req.params.id).select("-password");
        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }
        res.status(200).json(admin);
    } catch (error) {
        next(error);
    }
});

// PUT - update admin
Router.put("/:id", validateAdminId, async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const updates = {};

        if (name !== undefined) updates.name = name;
        if (email !== undefined) updates.email = email;
        if (password !== undefined) updates.password = password;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No fields provided for update"
            });
        }

        const updatedAdmin = await Admin.findByIdAndUpdate(
            req.params.id, 
            updates, 
            { new: true }
        ).select("-password");

        if (!updatedAdmin) {
            return res.status(404).json({
                message: "Admin not found" 
            });
        }

        res.status(200).json({
            message: "Admin updated successfully",
            admin: updatedAdmin
        });
    } catch (error) {
        next(error);
    }
});

export default Router;
