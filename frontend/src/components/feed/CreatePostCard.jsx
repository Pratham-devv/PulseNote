import { useState, useRef, useEffect } from 'react';
import {
  Card,
  CardContent,
  Stack,
  Avatar,
  TextField,
  Button,
  IconButton,
  Box,
  CircularProgress,
  Typography,
} from '@mui/material';
import {
  ImageRounded as ImageIcon,
  CloseRounded as CloseIcon,
  SendRounded as PostIcon,
} from '@mui/icons-material';
import { getInitials, getAvatarColor } from '../../utils/formatters';
import { postsAPI } from '../../services/api';
import { MAX_IMAGE_SIZE_BYTES, MAX_POST_TEXT_LENGTH } from '../../constants/config';

export default function CreatePostCard({
  user,
  onPostCreated,
  onRequireAuth,
  onNotify,
  inputRef,
}) {
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onNotify('Please select a valid image file.', 'warning');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      onNotify('Image must be smaller than 5 MB.', 'warning');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
  };

  const canSubmit = Boolean(text.trim() || imageFile);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth('login');
      return;
    }
    if (!canSubmit || submitting) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      if (text.trim()) formData.append('text', text.trim());
      if (imageFile) formData.append('image', imageFile);

      const { data } = await postsAPI.createPost(formData);
      onPostCreated(data.post);
      setText('');
      handleRemoveImage();
      onNotify('Post published!', 'success');
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to publish post. Please try again.';
      onNotify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Box component="form" onSubmit={handleSubmit}>
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Avatar
              sx={{
                width: { xs: 36, sm: 42 },
                height: { xs: 36, sm: 42 },
                fontWeight: 600,
                bgcolor: user ? getAvatarColor(user.username) : '#CBD5E1',
                color: user ? '#fff' : '#475569',
                flexShrink: 0,
              }}
            >
              {user ? getInitials(user.username) : '?'}
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                maxRows={6}
                placeholder={
                  user ? `What's on your mind, ${user.username}?` : 'Log in to share a post...'
                }
                value={text}
                inputRef={inputRef}
                onFocus={() => {
                  if (!user) onRequireAuth('login');
                }}
                onChange={(e) => setText(e.target.value)}
                disabled={submitting}
                inputProps={{ maxLength: MAX_POST_TEXT_LENGTH }}
                variant="standard"
                InputProps={{ disableUnderline: true }}
                sx={{
                  mt: 0.5,
                  '& textarea': {
                    fontSize: '0.975rem',
                    lineHeight: 1.5,
                  },
                }}
              />

              {previewUrl && (
                <Box
                  sx={{
                    position: 'relative',
                    mt: 1.5,
                    borderRadius: 2.5,
                    overflow: 'hidden',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Box
                    component="img"
                    src={previewUrl}
                    alt="Selected upload preview"
                    sx={{
                      width: '100%',
                      maxHeight: 340,
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                  <IconButton
                    size="small"
                    onClick={handleRemoveImage}
                    aria-label="Remove image"
                    disabled={submitting}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      bgcolor: 'rgba(15, 23, 42, 0.72)',
                      color: '#fff',
                      '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.9)' },
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              )}

              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{
                  mt: 2,
                  pt: 1.5,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFileChange}
                  />
                  <Button
                    size="small"
                    startIcon={<ImageIcon />}
                    onClick={() => {
                      if (!user) {
                        onRequireAuth('login');
                        return;
                      }
                      fileInputRef.current?.click();
                    }}
                    disabled={submitting}
                    sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
                  >
                    Photo
                  </Button>
                  {text.length > MAX_POST_TEXT_LENGTH - 200 && (
                    <Typography variant="caption" color="text.secondary">
                      {MAX_POST_TEXT_LENGTH - text.length} left
                    </Typography>
                  )}
                </Stack>

                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={!canSubmit || submitting}
                  endIcon={
                    submitting ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <PostIcon fontSize="small" />
                    )
                  }
                  sx={{ px: 2.5, py: 0.75 }}
                >
                  {submitting ? 'Posting...' : 'Post'}
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
