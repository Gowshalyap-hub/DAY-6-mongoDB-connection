import express from "express";
import mongoose from "mongoose";
import Student from "../model/student.js";

const Router = express.Router();

function validateStudentId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            message: "INVALID STUDENT ID"
        });
    }
    next();
}

Router.post("/", async (req, res, next) => {
    try {
        const { name, rollno, batch, department, role } = req.body;
        const newStudent = await Student.create({
            name,
            rollno,
            batch,
            department,
            role
        });

        res.status(201).json({
            message: "Student created successfully",
            student: newStudent
        });
    } catch (error) {
        next(error);
    }
});

Router.get("/", async (req, res, next) => {
    try {
        const students = await Student.find();
        res.status(200).json(students);
    } catch (error) {
        next(error);
    }
});

Router.get("/:id", validateStudentId, async (req, res, next) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }
        res.status(200).json(student);
    } catch (error) {
        next(error);
    }
});

Router.put("/:id", validateStudentId, async (req, res, next) => {
    try {
        const { name, rollno, batch, department, role } = req.body;
        const updates = {};

        if (name !== undefined) updates.name = name;
        if (rollno !== undefined) updates.rollno = rollno;
        if (batch !== undefined) updates.batch = batch;
        if (department !== undefined) updates.department = department;
        if (role !== undefined) updates.role = role;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No fields provided for update"
            });
        }

        const updatedStudent = await Student.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        if (!updatedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student updated successfully",
            student: updatedStudent
        });
    } catch (error) {
        next(error);
    }
});

Router.delete("/:id", validateStudentId, async (req, res, next) => {
    try {
        const deletedStudent = await Student.findByIdAndDelete(req.params.id);
        if (!deletedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully",
            student: deletedStudent
        });
    } catch (error) {
        next(error);
    }
});

export default Router;