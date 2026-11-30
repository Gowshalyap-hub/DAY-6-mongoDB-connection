import mongoose from "mongoose";
const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 50
    },
    rollno: {
        type: Number,
        required: true,
        min:3,
        max:10
    },
    batch: {
        type:Number,
        required:true,
        min:18,
        max:100
    },
    department:{
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 50
    },
    role: {
        type:String,
        enum: ["User","Admin","Student"],
    }
    },{
    timestamps: true
    });

    const student = mongoose.model("student",studentSchema);

    export default student;