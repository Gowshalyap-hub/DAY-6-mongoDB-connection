import express from "express";
import mongoose from "mongoose";
import User from "../model/User.js";
import {
    deleteCloudinaryImage,
    uploadImageToCloudinary
} from "../config/cloudinaryImage.js";
import { uploadSingleFile } from "../middleware/uploadMiddleware.js";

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

        let warning;
        if (deletedUser.filePublicId) {
            try {
                await deleteCloudinaryImage(deletedUser.filePublicId);
            } catch (error) {
                console.error("User was deleted, but its Cloudinary image cleanup failed:", error);
                warning = "User deleted, but the Cloudinary image could not be removed. Check backend logs.";
            }
        }

        res.status(200).json({
            message: "User deleted successfully",
            user: deletedUser,
            ...(warning ? { warning } : {})
        });
    } catch (error) {
        next(error);
    }
});

Router.post("/:id/upload", validateUserId, uploadSingleFile, async (req, res, next) => {
    let uploadedImage;
    let imageSaved = false;

    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image."
            });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const previousPublicId = user.filePublicId;
        uploadedImage = await uploadImageToCloudinary(req.file, "mern-app/users");

        user.fileUrl = uploadedImage.secure_url;
        user.filePublicId = uploadedImage.public_id;
        user.fileName = req.file.originalname;
        user.fileMimeType = req.file.mimetype;
        await user.save();
        imageSaved = true;

        let warning;
        if (previousPublicId && previousPublicId !== uploadedImage.public_id) {
            try {
                await deleteCloudinaryImage(previousPublicId);
            } catch (error) {
                console.error("New image was saved, but the previous Cloudinary image cleanup failed:", error);
                warning = "New image saved, but the previous Cloudinary image could not be removed. Check backend logs.";
            }
        }

        res.status(200).json({
            message: "Image uploaded successfully",
            fileUrl: uploadedImage.secure_url,
            publicId: uploadedImage.public_id,
            user,
            ...(warning ? { warning } : {})
        });
    } catch (error) {
        if (uploadedImage && !imageSaved) {
            try {
                await deleteCloudinaryImage(uploadedImage.public_id);
            } catch (cleanupError) {
                console.error("Could not clean up an image after its MongoDB save failed:", cleanupError);
            }
        }
        next(error);
    }
});

Router.delete("/:id/upload", validateUserId, async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        if (!user.filePublicId) {
            return res.status(404).json({
                message: "This user has no uploaded image"
            });
        }

        const publicId = user.filePublicId;
        user.fileUrl = null;
        user.filePublicId = null;
        user.fileName = null;
        user.fileMimeType = null;
        await user.save();

        let warning;
        try {
            await deleteCloudinaryImage(publicId);
        } catch (error) {
            console.error("Image metadata was removed from MongoDB, but Cloudinary cleanup failed:", error);
            warning = "Image removed from MongoDB, but Cloudinary cleanup failed. Check backend logs.";
        }

        res.status(200).json({
            message: "Image deleted successfully",
            user,
            ...(warning ? { warning } : {})
        });
    } catch (error) {
        next(error);
    }
});

export default Router;
