// src/routes/artsandcultureRoutes.js
const express = require('express');
const router = express.Router();
const ArtsAndCulture = require('../models/Artsandculture');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const authMiddleware = require('../middleware/auth');

// Correctly resolve project root and upload directory
const projectRoot = path.resolve(__dirname, '../../'); // Go up one level from src/routes
const uploadDir = path.join(projectRoot, 'public', 'arts');

// Ensure directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'art-' + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = path.extname(file.originalname).toLowerCase();
    const mimetype = file.mimetype;
    if (allowed.test(ext) && allowed.test(mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (jpeg, jpg, png, gif, webp) are allowed!'));
    }
  },
});

// GET all items
router.get('/', async (req, res) => {
  try {
    const items = await ArtsAndCulture.findAll({
      order: [['date', 'DESC']],
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single item
router.get('/:id', async (req, res) => {
  try {
    const item = await ArtsAndCulture.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST - Create
router.post('/', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Photo is required' });
    }

    const photoPath = `/arts/${req.file.filename}`; // Served via static

    const data = {
      ...req.body,
      photo: photoPath,
    };

    const item = await ArtsAndCulture.create(data);
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// PUT - Update
router.put('/:id', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    const item = await ArtsAndCulture.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });

    let photoPath = item.photo; // Keep old photo by default

    if (req.file) {
      // Delete old photo if exists
      const oldPhotoPath = path.join(projectRoot, 'public', item.photo);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
      photoPath = `/arts/${req.file.filename}`;
    }

    const updatedData = {
      ...req.body,
      photo: photoPath,
    };

    await item.update(updatedData);
    const updatedItem = await ArtsAndCulture.findByPk(req.params.id);
    res.json(updatedItem);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// DELETE
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const item = await ArtsAndCulture.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });

    // Delete photo file
    if (item.photo) {
      const photoFullPath = path.join(projectRoot, 'public', item.photo);
      if (fs.existsSync(photoFullPath)) {
        fs.unlinkSync(photoFullPath);
      }
    }

    await item.destroy();
    res.json({ message: 'Arts & Culture item deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;