const express = require('express');
const {
  getPosts,
  getMyPosts,
  createPost,
  deletePost,
  toggleLike,
  addComment,
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getPosts);
router.get('/mine', protect, getMyPosts);
router.post('/', protect, upload.single('image'), createPost);
router.delete('/:id', protect, deletePost);
router.patch('/:id/like', protect, toggleLike);
router.post('/:id/comments', protect, addComment);

module.exports = router;
