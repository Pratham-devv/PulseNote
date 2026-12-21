import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  Stack,
  Avatar,
  Typography,
  Button,
  Divider,
  Box,
  Chip,
  Tabs,
  Tab,
  TextField,
  Alert,
  IconButton,
  InputAdornment,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Skeleton,
} from '@mui/material';
import {
  ArrowBackRounded as BackIcon,
  LogoutRounded as LogoutIcon,
  EmailOutlined as EmailIcon,
  ContentCopyRounded as CopyIcon,
  CheckRounded as CheckIcon,
  CalendarTodayOutlined as CalendarIcon,
  VisibilityOutlined as ShowIcon,
  VisibilityOffOutlined as HideIcon,
  DeleteOutlineRounded as DeleteIcon,
  FavoriteRounded as HeartIcon,
  ChatBubbleOutlineRounded as CommentIcon,
  LockOutlined as LockIcon,
  PersonOutlineRounded as PersonIcon,
  GridViewRounded as PostsIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { postsAPI } from '../services/api';
import { getInitials, getAvatarColor, formatRelativeTime } from '../utils/formatters';

export default function AccountPage({ user, onBackToFeed, onLogout, onOpenAuth }) {
  const { stats, refreshProfile, updateProfile, changePassword } = useAuth();
  const { notify } = useNotification();

  const [tab, setTab] = useState('posts');
  const [copiedId, setCopiedId] = useState(false);

  // My Posts state
  const [myPosts, setMyPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Edit Profile state
  const [username, setUsername] = useState(user?.username || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState({ type: '', text: '' });

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    setUsername(user?.username || '');
  }, [user?.username]);

  const loadMyPosts = useCallback(async () => {
    if (!user) return;
    setPostsLoading(true);
    try {
      const { data } = await postsAPI.getMyPosts();
      setMyPosts(data.posts || []);
    } catch {
      notify('Could not load your posts.', 'error');
    } finally {
      setPostsLoading(false);
    }
  }, [user, notify]);

  useEffect(() => {
    if (user) {
      refreshProfile().catch(() => {});
      loadMyPosts();
    }
  }, [user?.id, refreshProfile, loadMyPosts]);

  const handleCopyId = async () => {
    if (!user?.id) return;
    try {
      await navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      notify('User ID copied to clipboard!', 'success');
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      notify('Could not copy User ID.', 'error');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileFeedback({ type: '', text: '' });

    const trimmed = username.trim();
    if (trimmed.length < 2) {
      setProfileFeedback({ type: 'error', text: 'Username must be at least 2 characters.' });
      return;
    }

    setProfileSaving(true);
    try {
      const res = await updateProfile(trimmed);
      setProfileFeedback({ type: 'success', text: res.message || 'Profile updated.' });
      notify('Profile updated!', 'success');
      loadMyPosts();
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordFeedback({ type: '', text: '' });

    if (!currentPassword) {
      setPasswordFeedback({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'New password must be different from your current password.',
      });
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      setPasswordFeedback({
        type: 'success',
        text: res.message || 'Password changed successfully.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify('Password updated successfully!', 'success');
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to change password.',
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await postsAPI.deletePost(deleteTarget._id);
      setMyPosts((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      refreshProfile().catch(() => {});
      notify('Post deleted.', 'success');
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to delete post.', 'error');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  if (!user) {
    return (
      <Card>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" mb={1}>
            You are not logged in
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Sign in or create an account to view your profile and manage your PulseNote account.
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="center">
            <Button variant="outlined" startIcon={<BackIcon />} onClick={onBackToFeed}>
              Back to Feed
            </Button>
            <Button variant="contained" onClick={() => onOpenAuth('login')}>
              Login
            </Button>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <Stack spacing={2.25}>
      <Box>
        <Button
          size="small"
          startIcon={<BackIcon />}
          onClick={onBackToFeed}
          sx={{ color: 'text.secondary' }}
        >
          Back to Feed
        </Button>
      </Box>

      {/* Profile Header Card */}
      <Card sx={{ overflow: 'hidden' }}>
        <Box
          sx={{
            height: 88,
            background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 55%, #EC4899 100%)',
          }}
        />
        <CardContent sx={{ pt: 0, px: { xs: 2, sm: 3 }, pb: 2.5 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ xs: 'center', sm: 'flex-end' }}
            justifyContent="space-between"
            sx={{ mt: -5, mb: 2 }}
          >
            <Avatar
              sx={{
                width: 80,
                height: 80,
                fontSize: '1.75rem',
                fontWeight: 700,
                bgcolor: getAvatarColor(user.username),
                border: '4px solid #fff',
                boxShadow: '0 4px 14px rgba(15, 23, 42, 0.14)',
              }}
            >
              {getInitials(user.username)}
            </Avatar>

            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<LogoutIcon fontSize="small" />}
              onClick={onLogout}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Logout
            </Button>
          </Stack>

          <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
            <Typography variant="h6" sx={{ fontSize: '1.25rem' }}>
              {user.username}
            </Typography>
            <Stack
              direction="row"
              spacing={0.75}
              alignItems="center"
              justifyContent={{ xs: 'center', sm: 'flex-start' }}
              mt={0.5}
              flexWrap="wrap"
            >
              <EmailIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
                {user.email}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              justifyContent={{ xs: 'center', sm: 'flex-start' }}
              flexWrap="wrap"
              mt={1.5}
              useFlexGap
            >
              <Chip
                size="small"
                variant="outlined"
                label={`User ID: ${user.id}`}
                onClick={handleCopyId}
                onDelete={handleCopyId}
                deleteIcon={copiedId ? <CheckIcon fontSize="small" /> : <CopyIcon fontSize="small" />}
                sx={{
                  maxWidth: '100%',
                  fontFamily: 'monospace',
                  fontSize: '0.72rem',
                  borderColor: 'divider',
                  bgcolor: '#F8FAFC',
                  '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
                }}
              />
              {memberSince && (
                <Chip
                  size="small"
                  icon={<CalendarIcon sx={{ fontSize: 14 }} />}
                  label={`Joined ${memberSince}`}
                  sx={{ fontSize: '0.75rem', bgcolor: '#EEF2FF', color: 'primary.dark' }}
                />
              )}
            </Stack>
          </Box>

          <Divider sx={{ my: 2.25 }} />

          {/* Stats Row */}
          <Stack direction="row" justifyContent="space-around" textAlign="center">
            <Box>
              <Typography variant="h6" color="text.primary">
                {stats.postsCount}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                Posts
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="h6" color="text.primary">
                {stats.likesReceived}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                Likes received
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="h6" color="text.primary">
                {stats.commentsReceived}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                Comments
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Tabs Card */}
      <Card>
        <Tabs
          value={tab}
          onChange={(_e, value) => {
            setTab(value);
            setProfileFeedback({ type: '', text: '' });
            setPasswordFeedback({ type: '', text: '' });
          }}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 1 }}
        >
          <Tab icon={<PostsIcon fontSize="small" />} iconPosition="start" label="My Posts" value="posts" />
          <Tab icon={<PersonIcon fontSize="small" />} iconPosition="start" label="Edit Profile" value="profile" />
          <Tab icon={<LockIcon fontSize="small" />} iconPosition="start" label="Security" value="security" />
        </Tabs>

        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          {/* Tab 1: My Posts */}
          {tab === 'posts' && (
            <Stack spacing={1.75}>
              {postsLoading ? (
                <>
                  <Skeleton variant="rounded" height={84} sx={{ borderRadius: 2.5 }} />
                  <Skeleton variant="rounded" height={84} sx={{ borderRadius: 2.5 }} />
                </>
              ) : myPosts.length === 0 ? (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <Typography variant="subtitle2" fontWeight={600} mb={0.5}>
                    No posts yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={2}>
                    Share your first thought or photo on PulseNote.
                  </Typography>
                  <Button variant="contained" size="small" onClick={onBackToFeed}>
                    Create a Post
                  </Button>
                </Box>
              ) : (
                myPosts.map((post) => (
                  <Box
                    key={post._id}
                    sx={{
                      p: 1.75,
                      borderRadius: 2.5,
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: '#FAFBFD',
                    }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="flex-start">
                      {post.imageUrl && (
                        <Box
                          component="img"
                          src={post.imageUrl}
                          alt="Post thumbnail"
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 2,
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          color="text.primary"
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            wordBreak: 'break-word',
                            mb: 0.75,
                          }}
                        >
                          {post.text || '(Image post)'}
                        </Typography>
                        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                          <Typography variant="caption" color="text.secondary">
                            {formatRelativeTime(post.createdAt)}
                          </Typography>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <HeartIcon sx={{ fontSize: 14, color: 'secondary.main' }} />
                            <Typography variant="caption" color="text.secondary">
                              {post.likes?.length || 0}
                            </Typography>
                          </Stack>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <CommentIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">
                              {post.comments?.length || 0}
                            </Typography>
                          </Stack>
                        </Stack>
                      </Box>
                      <IconButton
                        size="small"
                        color="error"
                        aria-label="Delete post"
                        onClick={() => setDeleteTarget(post)}
                        sx={{ flexShrink: 0 }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Box>
                ))
              )}
            </Stack>
          )}

          {/* Tab 2: Edit Profile */}
          {tab === 'profile' && (
            <Box component="form" onSubmit={handleProfileSave}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Account Details
                </Typography>

                {profileFeedback.text && (
                  <Alert severity={profileFeedback.type} sx={{ borderRadius: 2 }}>
                    {profileFeedback.text}
                  </Alert>
                )}

                <TextField
                  label="User ID"
                  value={user.id}
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    sx: { fontFamily: 'monospace', fontSize: '0.85rem', bgcolor: '#F8FAFC' },
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={handleCopyId} aria-label="Copy User ID">
                          {copiedId ? <CheckIcon fontSize="small" color="success" /> : <CopyIcon fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  label="Email"
                  value={user.email}
                  fullWidth
                  InputProps={{
                    readOnly: true,
                    sx: { bgcolor: '#F8FAFC' },
                  }}
                  helperText="Email cannot be changed."
                />

                <TextField
                  label="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  fullWidth
                  inputProps={{ minLength: 2, maxLength: 30 }}
                  helperText="Updating your username also updates it on all your posts."
                />

                <Box>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={profileSaving || username.trim() === user.username}
                    sx={{ px: 3 }}
                  >
                    {profileSaving ? <CircularProgress size={20} color="inherit" /> : 'Save Changes'}
                  </Button>
                </Box>
              </Stack>
            </Box>
          )}

          {/* Tab 3: Security / Change Password */}
          {tab === 'security' && (
            <Box component="form" onSubmit={handlePasswordChange}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>
                    Change Password
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    For your security, please enter your current password before choosing a new one.
                  </Typography>
                </Box>

                {passwordFeedback.text && (
                  <Alert severity={passwordFeedback.type} sx={{ borderRadius: 2 }}>
                    {passwordFeedback.text}
                  </Alert>
                )}

                <TextField
                  label="Current Password"
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  fullWidth
                  autoComplete="current-password"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowCurrent((prev) => !prev)}
                          aria-label="Toggle current password visibility"
                        >
                          {showCurrent ? <HideIcon fontSize="small" /> : <ShowIcon fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  label="New Password"
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  fullWidth
                  autoComplete="new-password"
                  inputProps={{ minLength: 6 }}
                  helperText="At least 6 characters"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowNew((prev) => !prev)}
                          aria-label="Toggle new password visibility"
                        >
                          {showNew ? <HideIcon fontSize="small" /> : <ShowIcon fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  label="Confirm New Password"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  fullWidth
                  autoComplete="new-password"
                  error={Boolean(confirmPassword && confirmPassword !== newPassword)}
                  helperText={
                    confirmPassword && confirmPassword !== newPassword
                      ? 'Passwords do not match'
                      : undefined
                  }
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowConfirm((prev) => !prev)}
                          aria-label="Toggle confirm password visibility"
                        >
                          {showConfirm ? <HideIcon fontSize="small" /> : <ShowIcon fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Box>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={passwordSaving}
                    sx={{ px: 3 }}
                  >
                    {passwordSaving ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      'Update Password'
                    )}
                  </Button>
                </Box>
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Delete Post Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={deleting ? undefined : () => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Delete post?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will permanently remove your post along with its likes and comments.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            {deleting ? <CircularProgress size={18} color="inherit" /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
