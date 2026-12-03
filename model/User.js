import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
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
    phone:{
        type: String,
        required:true,
        trim:true,
    },
    age: {
        type:Number,
        required:true,
        min:18,
        max:100
    },
    isValidUser:{
        type:Boolean,
        default:true
    },
    role: {
        type:String,
        enum: ["User","Admin"],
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

    const user = mongoose.model("User",userSchema);

    export default user;