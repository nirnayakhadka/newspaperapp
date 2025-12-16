// routes/homeRoute.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Home = require('../models/Home');
const authMiddleware = require('../middleware/auth');

// Ensure uploads directory exists
const uploadDir = 'public/home';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'home-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed (JPEG, JPG, PNG, GIF, WEBP)'));
    }
  }
});

// @route   GET /api/home
// @desc    Get all home items
// @access  Public
router.get('/', async (req, res) => {
  try {
    const homeItems = await Home.findAll({
      order: [['date', 'DESC']],
    });
    res.json(homeItems);
  } catch (error) {
    console.error('Error fetching home items:', error);
    res.status(500).json({ 
      message: 'Error fetching home items', 
      error: error.message 
    });
  }
});

// @route   GET /api/home/:id
// @desc    Get single home item by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const homeItem = await Home.findByPk(req.params.id);
    
    if (!homeItem) {
      return res.status(404).json({ message: 'Home item not found' });
    }
    
    res.json(homeItem);
  } catch (error) {
    console.error('Error fetching home item:', error);
    res.status(500).json({ 
      message: 'Error fetching home item', 
      error: error.message 
    });
  }
});

// @route   POST /api/home
// @desc    Create new home item
// @access  Private
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const {
      title_en,
      title_np,
      subtitle_en,
      subtitle_np,
      tag_en,
      tag_np,
      description_en,
      description_np,
      date,
    } = req.body;

    // Basic validation
    if (!title_en || !title_np || !description_en || !description_np) {
      return res.status(400).json({ 
        message: 'Required fields missing: title_en, title_np, description_en, description_np' 
      });
    }

    // Get image path from uploaded file
    const imagePath = req.file ? req.file.path : null;

    const newHomeItem = await Home.create({
      title_en,
      title_np,
      subtitle_en,
      subtitle_np,
      tag_en,
      tag_np,
      description_en,
      description_np,
      date,
      image: imagePath,
    });

    res.status(201).json(newHomeItem);
  } catch (error) {
    console.error('Error creating home item:', error);
    res.status(500).json({ 
      message: 'Error creating home item', 
      error: error.message 
    });
  }
});

// @route   PUT /api/home/:id
// @desc    Update home item
// @access  Private
router.put('/:id', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const homeItem = await Home.findByPk(req.params.id);
    
    if (!homeItem) {
      return res.status(404).json({ message: 'Home item not found' });
    }

    const {
      title_en,
      title_np,
      subtitle_en,
      subtitle_np,
      tag_en,
      tag_np,
      description_en,
      description_np,
      date,
      image, // This will be the old image path if no new file uploaded
    } = req.body;

    // Prepare update data
    const updateData = {
      title_en,
      title_np,
      subtitle_en,
      subtitle_np,
      tag_en,
      tag_np,
      description_en,
      description_np,
      date,
    };

    // If new image uploaded, use new path; otherwise keep old one
    if (req.file) {
      updateData.image = req.file.path;
      
      // Optional: Delete old image file if it exists
      if (homeItem.image && fs.existsSync(homeItem.image)) {
        try {
          fs.unlinkSync(homeItem.image);
        } catch (err) {
          console.error('Error deleting old image:', err);
        }
      }
    } else {
      updateData.image = image || homeItem.image;
    }

    await homeItem.update(updateData);

    res.json(homeItem);
  } catch (error) {
    console.error('Error updating home item:', error);
    res.status(500).json({ 
      message: 'Error updating home item', 
      error: error.message 
    });
  }
});

// @route   DELETE /api/home/:id
// @desc    Delete home item
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const homeItem = await Home.findByPk(req.params.id);
    
    if (!homeItem) {
      return res.status(404).json({ message: 'Home item not found' });
    }

    // Optional: Delete associated image file
    if (homeItem.image && fs.existsSync(homeItem.image)) {
      try {
        fs.unlinkSync(homeItem.image);
      } catch (err) {
        console.error('Error deleting image file:', err);
      }
    }

    await homeItem.destroy();
    res.json({ message: 'Home item deleted successfully' });
  } catch (error) {
    console.error('Error deleting home item:', error);
    res.status(500).json({ 
      message: 'Error deleting home item', 
      error: error.message 
    });
  }
});

module.exports = router;