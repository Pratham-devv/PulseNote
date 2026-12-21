import { useState } from 'react';
import {
  Card,
  CardContent,
  Stack,
  Avatar,
  Typography,
  Box,
  IconButton,
  Button,
  Collapse,
} from '@mui/material';
import {
  FavoriteRounded as HeartFilledIcon,
  FavoriteBorderRounded as HeartOutlineIcon,
  ChatBubbleOutlineRounded as CommentIcon,
} from '@mui/icons-material';
import CommentSection from './CommentSection';
import LikesDialog from './LikesDialog';
import { getInitials, getAvatarColor, formatRelativeTime } from '../../utils/formatters';

export default function PostCard({
  post,
  currentUser,
  onToggleLike,
  onAddComment,
  onRequireAuth,
}) {
  const [showComments, setShowComments] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);

  const likes = post.likes || [];
  const comments = post.comments || [];
  const isLiked = currentUser
    ? likes.some((like) => String(like.userId) === String(currentUser.id))
    : false;

  const handleLikeClick = () => {
    if (!currentUser) {
      onRequireAuth('login');
      return;
    }
    onToggleLike(post._id);
  };

  return (
    <>
      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: 1.5 } }}>
          <Stack direction="row" spacing={1.5} alignItems="center" mb={1.5}>
            <Avatar
              sx={{
                width: { xs: 38, sm: 42 },
                height: { xs: 38, sm: 42 },
                fontWeight: 600,
                bgcolor: getAvatarColor(post.username),
                flexShrink: 0,
              }}
            >
              {getInitials(post.username)}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                variant="subtitle2"
                fontWeight={700}
                color="text.primary"
                lineHeight={1.2}
                noWrap
              >
                {post.username}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatRelativeTime(post.createdAt)}
              </Typography>
            </Box>
          </Stack>

          {post.text && (
            <Typography
              variant="body1"
              color="text.primary"
              sx={{
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                mb: post.imageUrl ? 1.5 : 1,
                fontSize: '0.96rem',
                lineHeight: 1.55,
              }}
            >
              {post.text}
            </Typography>
          )}

          {post.imageUrl && (
            <Box
              sx={{
                mt: 1,
                mb: 1.25,
                borderRadius: 3,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: '#F8FAFC',
              }}
            >
              <Box
                component="img"
                src={post.imageUrl}
                alt={`Post by ${post.username}`}
                loading="lazy"
                sx={{
                  width: '100%',
                  maxHeight: { xs: 360, sm: 520 },
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </Box>
          )}

          <Stack direction="row" alignItems="center" spacing={2} sx={{ pt: 0.75 }}>
            <Stack direction="row" alignItems="center" spacing={0.25}>
              <IconButton
                size="small"
                onClick={handleLikeClick}
                aria-label={isLiked ? 'Unlike post' : 'Like post'}
                sx={{
                  color: isLiked ? 'secondary.main' : 'text.secondary',
                  transition: 'transform 0.15s ease',
                  '&:active': { transform: 'scale(1.2)' },
                  '&:hover': {
                    color: 'secondary.main',
                    bgcolor: 'rgba(230, 73, 128, 0.08)',
                  },
                }}
              >
                {isLiked ? <HeartFilledIcon fontSize="small" /> : <HeartOutlineIcon fontSize="small" />}
              </IconButton>
              <Button
                size="small"
                onClick={() => setLikesOpen(true)}
                sx={{
                  minWidth: 'auto',
                  px: 0.75,
                  py: 0.25,
                  color: 'text.secondary',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  '&:hover': { color: 'text.primary', bgcolor: 'transparent' },
                }}
              >
                {likes.length} {likes.length === 1 ? 'like' : 'likes'}
              </Button>
            </Stack>

            <Button
              size="small"
              startIcon={<CommentIcon fontSize="small" />}
              onClick={() => setShowComments((prev) => !prev)}
              sx={{
                color: showComments ? 'primary.main' : 'text.secondary',
                fontSize: '0.85rem',
                fontWeight: 600,
                px: 1,
                '&:hover': {
                  color: 'primary.main',
                  bgcolor: 'rgba(59, 91, 219, 0.06)',
                },
              }}
            >
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </Button>
          </Stack>

          <Collapse in={showComments} timeout="auto" unmountOnExit>
            <CommentSection
              comments={comments}
              currentUser={currentUser}
              onAddComment={(text) => onAddComment(post._id, text)}
              onRequireAuth={() => onRequireAuth('login')}
            />
          </Collapse>
        </CardContent>
      </Card>

      <LikesDialog open={likesOpen} onClose={() => setLikesOpen(false)} likes={likes} />
    </>
  );
}
