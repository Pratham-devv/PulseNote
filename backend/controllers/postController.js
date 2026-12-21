const mongoose = require('mongoose');
const Post = require('../models/Post');
const { uploadImageBuffer } = require('../config/cloudinary');

/**
 * GET /api/posts?cursor=<lastPostId>&limit=10 (public)
 *
 * Uses cursor-based pagination on MongoDB's monotonic ObjectId `_id`.
 * We fetch `limit + 1` records sorted by `_id: -1` (newest first):
 *  - If more than `limit` records come back, `hasMore` is true and we slice to `limit`.
 *  - `nextCursor` is the `_id` of the last returned post, passed to the next request.
 */
const getPosts = async (req, res) => {
  try {
    const rawLimit = parseInt(req.query.limit, 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 50) : 10;
    const { cursor } = req.query;

    const filter = {};
    if (cursor) {
      if (!mongoose.Types.ObjectId.isValid(cursor)) {
        return res.status(400).json({ message: 'Invalid cursor parameter.' });
      }
      filter._id = { $lt: new mongoose.Types.ObjectId(cursor) };
    }

    const docs = await Post.find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .lean();

    const hasMore = docs.length > limit;
    const posts = hasMore ? docs.slice(0, limit) : docs;
    const nextCursor = hasMore && posts.length > 0 ? posts[posts.length - 1]._id.toString() : null;

    return res.status(200).json({
      posts,
      nextCursor,
      hasMore,
    });
  } catch (err) {
    console.error('Get posts error:', err);
    return res.status(500).json({ message: 'Failed to load posts.' });
  }
};

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * POST /api/posts (protected)
 * Accepts multipart/form-data (optional `text`, optional `image` file) or JSON (`text`, `imageUrl`).
 */
const createPost = async (req, res) => {
  try {
    const body = req.body || {};
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    let imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';

    if (imageUrl && !isValidHttpUrl(imageUrl)) {
      return res.status(400).json({ message: 'imageUrl must be a valid http or https URL.' });
    }

    if (req.file && req.file.buffer) {
      try {
        const uploadResult = await uploadImageBuffer(req.file.buffer);
        imageUrl = uploadResult.secure_url;
      } catch (uploadErr) {
        console.error('Cloudinary upload error:', uploadErr);
        return res.status(502).json({
          message: 'Image upload failed. Please try again later.',
        });
      }
    }

    if (!text && !imageUrl) {
      return res.status(400).json({ message: 'A post must contain either text or an image.' });
    }

    const post = await Post.create({
      authorId: req.user._id,
      username: req.user.username,
      text,
      imageUrl,
      likes: [],
      comments: [],
    });

    return res.status(201).json({ post });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const firstError = Object.values(err.errors)[0]?.message || 'Invalid post data.';
      return res.status(400).json({ message: firstError });
    }
    console.error('Create post error:', err);
    return res.status(500).json({ message: 'Failed to create post.' });
  }
};

/**
 * PATCH /api/posts/:id/like (protected)
 *
 * Atomically toggles the authenticated user in `post.likes` using two guarded
 * `findOneAndUpdate` operations so concurrent clicks never create duplicate likes:
 *  1. If `likes.userId` already matches, `$pull` removes it (unlike).
 *  2. Otherwise, if `likes.userId` is absent (`$ne`), `$push` adds `{ userId, username }` (like).
 */
const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const userId = req.user._id;
    const { username } = req.user;

    // Step 1: Attempt atomic unlike
    let updatedPost = await Post.findOneAndUpdate(
      { _id: id, 'likes.userId': userId },
      { $pull: { likes: { userId } } },
      { new: true, select: 'likes' }
    ).lean();

    let liked = false;

    // Step 2: If user had not liked the post, attempt atomic like (guarded by $ne)
    if (!updatedPost) {
      updatedPost = await Post.findOneAndUpdate(
        { _id: id, 'likes.userId': { $ne: userId } },
        { $push: { likes: { userId, username } } },
        { new: true, select: 'likes' }
      ).lean();

      if (updatedPost) {
        liked = true;
      } else {
        // Post either doesn't exist or a concurrent request just inserted this user's like
        const existingPost = await Post.findById(id).select('likes').lean();
        if (!existingPost) {
          return res.status(404).json({ message: 'Post not found.' });
        }
        updatedPost = existingPost;
        liked = existingPost.likes.some((l) => l.userId.toString() === userId.toString());
      }
    }

    return res.status(200).json({
      postId: id,
      likes: updatedPost.likes,
      likesCount: updatedPost.likes.length,
      liked,
    });
  } catch (err) {
    console.error('Toggle like error:', err);
    return res.status(500).json({ message: 'Failed to update like.' });
  }
};

/**
 * POST /api/posts/:id/comments (protected)
 * Validates non-empty comment text and atomically appends it to `post.comments`.
 */
const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const body = req.body || {};
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    if (!text) {
      return res.status(400).json({ message: 'Comment text cannot be empty.' });
    }
    if (text.length > 1000) {
      return res.status(400).json({ message: 'Comment cannot exceed 1000 characters.' });
    }

    const newComment = {
      userId: req.user._id,
      username: req.user.username,
      text,
      createdAt: new Date(),
    };

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { $push: { comments: newComment } },
      { new: true, runValidators: true, select: 'comments' }
    ).lean();

    if (!updatedPost) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const createdComment = updatedPost.comments[updatedPost.comments.length - 1];

    return res.status(201).json({
      postId: id,
      comment: createdComment,
      comments: updatedPost.comments,
      commentsCount: updatedPost.comments.length,
    });
  } catch (err) {
    console.error('Add comment error:', err);
    return res.status(500).json({ message: 'Failed to add comment.' });
  }
};

/**
 * GET /api/posts/mine (protected)
 * Returns all posts authored by the currently authenticated user, newest first.
 */
const getMyPosts = async (req, res) => {
  try {
    const posts = await Post.find({ authorId: req.user._id }).sort({ _id: -1 }).lean();
    return res.status(200).json({ posts });
  } catch (err) {
    console.error('Get my posts error:', err);
    return res.status(500).json({ message: 'Failed to load your posts.' });
  }
};

/**
 * DELETE /api/posts/:id (protected)
 * Allows a user to delete only their own post.
 */
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const post = await Post.findById(id).select('authorId');
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.authorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    await Post.deleteOne({ _id: id });
    return res.status(200).json({ message: 'Post deleted.', postId: id });
  } catch (err) {
    console.error('Delete post error:', err);
    return res.status(500).json({ message: 'Failed to delete post.' });
  }
};

module.exports = { getPosts, getMyPosts, createPost, deletePost, toggleLike, addComment };
