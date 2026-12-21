const mongoose = require('mongoose');

// Embedded subdocuments keep the database strictly to TWO collections: `users` and `posts`.
// No separate `likes` or `comments` collections are created.
const likeSubSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const commentSubSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  username: {
    type: String,
    required: true,
    trim: true,
  },
  text: {
    type: String,
    required: [true, 'Comment text is required'],
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const postSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Post text cannot exceed 2000 characters'],
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    likes: {
      type: [likeSubSchema],
      default: [],
    },
    comments: {
      type: [commentSubSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'posts',
  }
);

// Reject posts where BOTH text and imageUrl are empty.
// Either text alone, imageUrl alone, or both together are allowed.
postSchema.pre('validate', function validateContent() {
  const hasText = typeof this.text === 'string' && this.text.trim().length > 0;
  const hasImage = typeof this.imageUrl === 'string' && this.imageUrl.trim().length > 0;

  if (!hasText && !hasImage) {
    this.invalidate('text', 'A post must contain either text or an image.');
  }
});

module.exports = mongoose.model('Post', postSchema);
