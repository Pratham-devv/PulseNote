import { useState } from 'react';
import {
  Card,
  CardContent,
  Tabs,
  Tab,
  TextField,
  Button,
  Alert,
  Stack,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import { ArrowBackRounded as BackIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export default function LoginPage({ initialTab = 'login', onSuccess, onBackToFeed }) {
  const { login, signup } = useAuth();
  const { notify } = useNotification();

  const [tab, setTab] = useState(initialTab);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (tab === 'signup') {
        const user = await signup(username.trim(), email.trim(), password);
        notify(`Welcome, ${user.username}!`, 'success');
      } else {
        const user = await login(email.trim(), password);
        notify(`Welcome back, ${user.username}!`, 'success');
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Stack spacing={2}>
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

      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Typography variant="h6" mb={0.5}>
            {tab === 'login' ? 'Welcome back' : 'Create an account'}
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2.5}>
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
        </CardContent>
      </Card>
    </Stack>
  );
}
