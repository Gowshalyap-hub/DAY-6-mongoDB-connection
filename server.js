import mongoose from "mongoose"
import express from "express"
import helmet from "helmet"
import cors from "cors"
import dotenv from "dotenv"

import userRoutes from "./routes/userRoute.js";
import adminRoutes from "./routes/adminRoute.js"
import studentRoutes from "./routes/studentRoute.js";

dotenv.config();// after calling only we can able to access

const port = process.env.PORT || 5000;
const app = express();

app.use(helmet());
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.use("/api/users",userRoutes);
app.use("/api/admin",adminRoutes);
app.use("/api/students", studentRoutes);

mongoose.set("sanitizeFilter",true);

const startServer = async()=>{
    try{
        await mongoose.connect(process.env.MONGODB_URI);

        app.listen(port, () => {
            console.log(`server running on http://localhost:${port}`);
        });
    }
    catch(error){
        console.error("MongoDB conncetion failed: ",error);
        process.exit(1);
    }
};
//mongodb+srv://gowshalyap2025aiml_db_user:<db_password>@cluster0.qomedn1.mongodb.net/
startServer();
