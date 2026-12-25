const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const ALLOWED_EXTENSIONS = ['.glb', '.gltf'];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 60);
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${baseName}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new Error('Invalid file extension. Only .glb and .gltf files are allowed.'));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

/**
 * Validates the uploaded file's binary magic bytes (for .glb) or JSON structure (for .gltf)
 * so we never trust the file extension alone.
 */
const validateUploadedModelContent = (filePath, ext) => {
  const fd = fs.openSync(filePath, 'r');
  try {
    if (ext === '.glb') {
      // GLB binary format starts with 4-byte magic: 0x46546C67 ("glTF" in ASCII little-endian)
      const header = Buffer.alloc(12);
      const bytesRead = fs.readSync(fd, header, 0, 12, 0);
      if (bytesRead < 12) {
        return { valid: false, reason: 'File is too small to be a valid GLB.' };
      }
      const magic = header.toString('ascii', 0, 4);
      if (magic !== 'glTF') {
        return { valid: false, reason: 'Invalid GLB magic header. File is not a valid binary glTF.' };
      }
      return { valid: true };
    }

    if (ext === '.gltf') {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(content);
      if (!parsed || typeof parsed !== 'object' || !parsed.asset || !parsed.asset.version) {
        return { valid: false, reason: 'Invalid GLTF JSON: missing required "asset.version" field.' };
      }
      return { valid: true };
    }

    return { valid: false, reason: 'Unsupported file type.' };
  } catch (err) {
    return { valid: false, reason: `File content validation failed: ${err.message}` };
  } finally {
    fs.closeSync(fd);
  }
};

module.exports = {
  upload,
  validateUploadedModelContent,
  UPLOADS_DIR,
  MAX_FILE_SIZE,
};
