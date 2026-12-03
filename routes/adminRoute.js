import express from "express";
import mongoose from "mongoose";
import Admin from "../model/Admin.js";
import {
    deleteCloudinaryImage,
    uploadImageToCloudinary
} from "../config/cloudinaryImage.js";
import { uploadSingleFile } from "../middleware/uploadMiddleware.js";

const Router = express.Router();

function getPublicAdmin(admin) {
    const publicAdmin = admin.toObject();
    delete publicAdmin.password;
    return publicAdmin;
}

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
            admin: getPublicAdmin(newAdmin)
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

Router.delete("/:id", validateAdminId, async (req, res, next) => {
    try {
        const deletedAdmin = await Admin.findByIdAndDelete(req.params.id);
        if (!deletedAdmin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }

        let warning;
        if (deletedAdmin.filePublicId) {
            try {
                await deleteCloudinaryImage(deletedAdmin.filePublicId);
            } catch (error) {
                console.error("Admin was deleted, but its Cloudinary image cleanup failed:", error);
                warning = "Admin deleted, but the Cloudinary image could not be removed. Check backend logs.";
            }
        }

        res.status(200).json({
            message: "Admin deleted successfully",
            admin: {
                _id: deletedAdmin._id,
                name: deletedAdmin.name,
                email: deletedAdmin.email
            },
            ...(warning ? { warning } : {})
        });
    } catch (error) {
        next(error);
    }
});

Router.post("/:id/upload", validateAdminId, uploadSingleFile, async (req, res, next) => {
    let uploadedImage;
    let imageSaved = false;

    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image."
            });
        }

        const admin = await Admin.findById(req.params.id);
        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }

        const previousPublicId = admin.filePublicId;
        uploadedImage = await uploadImageToCloudinary(req.file, "mern-app/admins");

        admin.fileUrl = uploadedImage.secure_url;
        admin.filePublicId = uploadedImage.public_id;
        admin.fileName = req.file.originalname;
        admin.fileMimeType = req.file.mimetype;
        await admin.save();
        imageSaved = true;

        let warning;
        if (previousPublicId && previousPublicId !== uploadedImage.public_id) {
            try {
                await deleteCloudinaryImage(previousPublicId);
            } catch (error) {
                console.error("New admin image was saved, but the previous Cloudinary image cleanup failed:", error);
                warning = "New image saved, but the previous Cloudinary image could not be removed. Check backend logs.";
            }
        }

        res.status(200).json({
            message: "Image uploaded successfully",
            fileUrl: uploadedImage.secure_url,
            publicId: uploadedImage.public_id,
            admin: getPublicAdmin(admin),
            ...(warning ? { warning } : {})
        });
    } catch (error) {
        if (uploadedImage && !imageSaved) {
            try {
                await deleteCloudinaryImage(uploadedImage.public_id);
            } catch (cleanupError) {
                console.error("Could not clean up an admin image after its MongoDB save failed:", cleanupError);
            }
        }
        next(error);
    }
});

Router.delete("/:id/upload", validateAdminId, async (req, res, next) => {
    try {
        const admin = await Admin.findById(req.params.id);
        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }
        if (!admin.filePublicId) {
            return res.status(404).json({
                message: "This admin has no uploaded image"
            });
        }

        const publicId = admin.filePublicId;
        admin.fileUrl = null;
        admin.filePublicId = null;
        admin.fileName = null;
        admin.fileMimeType = null;
        await admin.save();

        let warning;
        try {
            await deleteCloudinaryImage(publicId);
        } catch (error) {
            console.error("Admin image metadata was removed from MongoDB, but Cloudinary cleanup failed:", error);
            warning = "Image removed from MongoDB, but Cloudinary cleanup failed. Check backend logs.";
        }

        res.status(200).json({
            message: "Image deleted successfully",
            admin: getPublicAdmin(admin),
            ...(warning ? { warning } : {})
        });
    } catch (error) {
        next(error);
    }
});

export default Router;
