const multer = require("multer");
const path = require("path");
const fs = require("fs");
const uploadsDirectory = path.join(__dirname, "..", "public", "uploads", "comprobantes");
fs.mkdirSync(uploadsDirectory, { recursive: true });


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDirectory);
    },
    filename: (req, file, cb) => {
        const usuario_id = req.session.usuario.id;
        const extension = path.extname(file.originalname);
        const nombreArchivo = `comprobante_${usuario_id}_${Date.now()}${extension}`;
        cb(null, nombreArchivo);
    }
});

const fileFilter = (req, file, cb) => {
    const tiposPermitidos = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];

    if (tiposPermitidos.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Solo se permiten imágenes (jpg, png) o PDF"));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
});

module.exports = upload;