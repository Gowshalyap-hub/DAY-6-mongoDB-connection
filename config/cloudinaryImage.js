import cloudinary from "./cloudinary.js";
import streamifier from "streamifier";

export function uploadImageToCloudinary(file, folder) {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else if (!result) {
                    reject(new Error("Cloudinary returned no upload result."));
                } else {
                    resolve(result);
                }
            }
        );

        streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });
}

export async function deleteCloudinaryImage(publicId) {
    const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image"
    });

    if (result.result !== "ok" && result.result !== "not found") {
        throw new Error(`Cloudinary could not delete the image: ${result.result}`);
    }
}
