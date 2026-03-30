const express = require('express');
const router = express.Router();
const {
    getVideos,
    getAdminVideos,
    createVideo,
    updateVideo,
    deleteVideo,
} = require('../controllers/videoController');
const { protect, admin } = require('../middleware/authMiddleware');
// ✅ No upload middleware needed — files go directly to Cloudinary from frontend

// Public route
router.get('/',           getVideos);

// Admin routes
router.get('/admin',      protect, admin, getAdminVideos);
router.post('/',          protect, admin, createVideo);   // ← no upload middleware
router.put('/:id',        protect, admin, updateVideo);
router.delete('/:id',     protect, admin, deleteVideo);

module.exports = router;