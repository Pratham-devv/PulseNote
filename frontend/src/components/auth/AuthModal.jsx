import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Tabs,
  Tab,
  TextField,
  Button,
  Alert,
  Stack,
  Typography,
  IconButton,
  CircularProgress,
} from '@mui/material';
import { CloseRounded as CloseIcon } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

export default function AuthModal({ open, initialTab = 'login', onClose, onSuccess }) {
  const { login, signup } = useAuth();
  const [tab, setTab] = useState(initialTab);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setError('');
    }
  }, [open, initialTab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (tab === 'signup') {
        const user = await signup(username.trim(), email.trim(), password);
        onSuccess(`Welcome, ${user.username}!`);
      } else {
        const user = await login(email.trim(), password);
        onSuccess(`Welcome back, ${user.username}!`);
      }
      setUsername('');
      setEmail('');
      setPassword('');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      scroll="body"
      PaperProps={{ sx: { borderRadius: 3, m: { xs: 1.5, sm: 2 } } }}
    >
      <DialogContent sx={{ p: { xs: 2.25, sm: 3 }, position: 'relative' }}>
        <IconButton
          size="small"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close auth dialog"
          sx={{ position: 'absolute', top: 12, right: 12 }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>

        <Typography variant="h6" mb={0.5}>
          {tab === 'login' ? 'Welcome back' : 'Create an account'}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          {tab === 'login'
            ? 'Log in to create posts, like, and comment.'
            : 'Join PulseNote to share updates with everyone.'}
        </Typography>

        <Tabs
          value={tab}
          onChange={(_e, val) => {
            setTab(val);
            setError('');
          }}
          variant="fullWidth"
          sx={{ mb: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Tab label="Login" value="login" />
          <Tab label="Sign Up" value="signup" />
        </Tabs>

        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {tab === 'signup' && (
              <TextField
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                fullWidth
                autoComplete="username"
                inputProps={{ minLength: 2, maxLength: 30 }}
              />
            )}
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              autoComplete="email"
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              inputProps={{ minLength: 6 }}
              helperText={tab === 'signup' ? 'At least 6 characters' : undefined}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={submitting}
              sx={{ py: 1.2, mt: 0.5 }}
            >
              {submitting ? (
                <CircularProgress size={22} color="inherit" />
              ) : tab === 'login' ? (
                'Login'
              ) : (
                'Create Account'
              )}
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
