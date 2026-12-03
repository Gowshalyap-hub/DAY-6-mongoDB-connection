import mongoose from "mongoose";
const adminSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 50
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        maxlength: 100
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
        maxlength: 100
    },
    fileUrl: {
        type: String,
        default: null
    },
    filePublicId: {
        type: String,
        default: null
    },
    fileName: {
        type: String,
        default: null
    },
    fileMimeType: {
        type: String,
        default: null
    }
    },{
    timestamps: true
    });

    const Admin = mongoose.model("Admin",adminSchema);

    export default Admin;