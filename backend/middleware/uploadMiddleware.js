
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// =====================================
// UPLOAD FOLDER
// =====================================

const uploadFolder = path.resolve(__dirname, "../uploads");

// Automatically create uploads folder
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}


// =====================================
// ALLOWED FILE TYPES
// =====================================

const allowedFiles = {
    ".pdf": ["application/pdf"],

    ".doc": ["application/msword"],

    ".docx": [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ]
};


// =====================================
// MULTER STORAGE CONFIGURATION
// =====================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadFolder);
    },

    filename: (req, file, cb) => {

        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueName =
            `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;

        cb(null, uniqueName);
    }

});


// =====================================
// FILE VALIDATION
// =====================================

const fileFilter = (req, file, cb) => {

    const extension = path.extname(file.originalname).toLowerCase();

    const allowedMimeTypes = allowedFiles[extension];

    if (
        allowedMimeTypes &&
        allowedMimeTypes.includes(file.mimetype)
    ) {
        return cb(null, true);
    }

    return cb(
        new Error("Only PDF, DOC and DOCX files are allowed")
    );

};


// =====================================
// MULTER CONFIGURATION
// =====================================

const upload = multer({

    storage: storage,

    fileFilter: fileFilter,

    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
        files: 1
    }

});


// =====================================
// UPLOAD ERROR HANDLER
// =====================================

const handleUploadError = (err, req, res, next) => {

    if (!err) {
        return next();
    }

    if (err instanceof multer.MulterError) {

        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "File size must not exceed 5 MB"
            });
        }

        if (err.code === "LIMIT_FILE_COUNT") {
            return res.status(400).json({
                success: false,
                message: "Only one document can be uploaded"
            });
        }

        if (err.code === "LIMIT_UNEXPECTED_FILE") {
            return res.status(400).json({
                success: false,
                message: "Unexpected file field. Use submissionFile"
            });
        }

        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    return res.status(400).json({
        success: false,
        message: err.message || "File upload failed"
    });

};


// =====================================
// EXPORT
// =====================================

module.exports = upload;
module.exports.handleUploadError = handleUploadError;
