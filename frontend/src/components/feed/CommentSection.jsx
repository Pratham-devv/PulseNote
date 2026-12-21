import { useState } from 'react';
import {
  Box,
  Stack,
  Avatar,
  Typography,
  TextField,
  IconButton,
  Divider,
  CircularProgress,
  Button,
} from '@mui/material';
import { SendRounded as SendIcon } from '@mui/icons-material';
import { getInitials, getAvatarColor, formatRelativeTime } from '../../utils/formatters';
import { MAX_COMMENT_LENGTH } from '../../constants/config';

export default function CommentSection({
  comments = [],
  currentUser,
  onAddComment,
  onRequireAuth,
}) {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    if (!currentUser) {
      onRequireAuth();
      return;
    }

    setSubmitting(true);
    setText('');
    const success = await onAddComment(trimmed);
    if (!success) {
      setText(trimmed);
    }
    setSubmitting(false);
  };

  return (
    <Box sx={{ pt: 1.5 }}>
      <Divider sx={{ mb: 1.5 }} />

      {comments.length > 0 ? (
        <Stack spacing={1.25} sx={{ mb: 2, maxHeight: 280, overflowY: 'auto', pr: 0.5 }}>
          {comments.map((comment, idx) => (
            <Stack
              key={comment._id || `temp-${idx}`}
              direction="row"
              spacing={1.25}
              alignItems="flex-start"
              sx={{ opacity: comment.optimistic ? 0.7 : 1 }}
            >
              <Avatar
                sx={{
                  width: 30,
                  height: 30,
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  bgcolor: getAvatarColor(comment.username),
                  mt: 0.25,
                }}
              >
                {getInitials(comment.username)}
              </Avatar>
              <Box
                sx={{
                  bgcolor: '#F1F5F9',
                  borderRadius: 2.5,
                  px: 1.5,
                  py: 0.85,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <Stack direction="row" spacing={1} alignItems="baseline" flexWrap="wrap">
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.primary"
                    noWrap
                    sx={{ maxWidth: '100%' }}
                  >
                    {comment.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                    {comment.optimistic ? 'Sending...' : formatRelativeTime(comment.createdAt)}
                  </Typography>
                </Stack>
                <Typography
                  variant="body2"
                  color="text.primary"
                  sx={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap', mt: 0.2 }}
                >
                  {comment.text}
                </Typography>
              </Box>
            </Stack>
          ))}
        </Stack>
      ) : (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
          No comments yet. Start the conversation!
        </Typography>
      )}

      {currentUser ? (
        <Box component="form" onSubmit={handleSubmit}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Avatar
              sx={{
                width: 30,
                height: 30,
                fontSize: '0.72rem',
                fontWeight: 600,
                bgcolor: getAvatarColor(currentUser.username),
              }}
            >
              {getInitials(currentUser.username)}
            </Avatar>
            <TextField
              fullWidth
              size="small"
              placeholder="Write a comment..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={submitting}
              inputProps={{ maxLength: MAX_COMMENT_LENGTH }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 6,
                  bgcolor: '#F8FAFC',
                  fontSize: '0.875rem',
                },
              }}
            />
            <IconButton
              type="submit"
              color="primary"
              disabled={!text.trim() || submitting}
              aria-label="Send comment"
              sx={{
                bgcolor: text.trim() ? 'primary.main' : 'action.disabledBackground',
                color: text.trim() ? '#fff' : 'text.disabled',
                width: 36,
                height: 36,
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
              }}
            >
              {submitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <SendIcon sx={{ fontSize: 18 }} />
              )}
            </IconButton>
          </Stack>
        </Box>
      ) : (
        <Button
          size="small"
          variant="text"
          onClick={onRequireAuth}
          sx={{ px: 0.5, fontWeight: 600 }}
        >
          Log in to add a comment
        </Button>
      )}
    </Box>
  );
}
