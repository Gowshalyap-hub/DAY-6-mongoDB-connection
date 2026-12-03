import multer from "multer";

const storage = multer.memoryStorage(); // Store files in memory

const allowedTypes = [
    "image/jpeg", "image/png", "image/webp"
]; // Allowed file types

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024,
        files:1
     }, // Limit file size to 5MB
    fileFilter: (req, file, cb) => {
        if(allowedTypes.includes(file.mimetype)) {
            cb(null, true); // Accept the file
        } else {
            cb(new Error("Invalid file type. Only JPEG, PNG, and WEBP are allowed.")); // Reject the file
        }
    }
});

export const uploadSingleFile = (req, res, next) => {
    upload.single("file")(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            return res.status(400).json({
                message: err.code === "LIMIT_FILE_SIZE"
                ? "File size exceeds the limit of 5MB." 
                : err.message
                });
        }
        if (err) {
            return res.status(400).json({ 
                message: err.message 
            });
        }
        next();
    });
};

export default upload;