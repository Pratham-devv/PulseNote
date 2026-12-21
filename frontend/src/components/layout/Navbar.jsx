import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Avatar,
  Stack,
  Container,
} from '@mui/material';
import {
  AutoAwesomeRounded as BrandIcon,
  LogoutRounded as LogoutIcon,
  LoginRounded as LoginIcon,
} from '@mui/icons-material';
import { getInitials, getAvatarColor } from '../../utils/formatters';

export default function Navbar({ user, onOpenAuth, onLogout, onLogoClick, onAccountClick }) {
  return (
    <AppBar position="sticky" elevation={0}>
      <Container maxWidth="md" disableGutters>
        <Toolbar sx={{ px: { xs: 1.5, sm: 3 }, minHeight: { xs: 56, sm: 64 }, gap: 1, justifyContent: 'space-between' }}>
          {/* Brand */}
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            onClick={onLogoClick}
            sx={{ cursor: 'pointer', userSelect: 'none', flexShrink: 0 }}
          >
            <Box
              sx={{
                width: { xs: 34, sm: 38 },
                height: { xs: 34, sm: 38 },
                borderRadius: 2.75,
                background: 'linear-gradient(135deg, #4F46E5 0%, #EC4899 100%)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)',
              }}
            >
              <BrandIcon fontSize="small" />
            </Box>
            <Box>
              <Typography
                variant="h6"
                color="text.primary"
                sx={{ fontSize: { xs: '1.05rem', sm: '1.15rem' }, lineHeight: 1.1 }}
              >
                PulseNote
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: { xs: 'none', sm: 'block' }, fontSize: '0.68rem', letterSpacing: '0.02em' }}
              >
                Share your moment
              </Typography>
            </Box>
          </Stack>

          {/* Right User / Auth Actions */}
          {user ? (
            <Stack direction="row" spacing={{ xs: 0.75, sm: 1.5 }} alignItems="center" sx={{ minWidth: 0 }}>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                onClick={onAccountClick}
                sx={{
                  cursor: 'pointer',
                  borderRadius: 2,
                  px: { xs: 0.5, sm: 0.75 },
                  py: 0.5,
                  minWidth: 0,
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    bgcolor: getAvatarColor(user.username),
                    flexShrink: 0,
                  }}
                >
                  {getInitials(user.username)}
                </Avatar>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color="text.primary"
                  noWrap
                  sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 160 }}
                >
                  {user.username}
                </Typography>
              </Stack>
              <Button
                variant="outlined"
                color="inherit"
                size="small"
                startIcon={<LogoutIcon fontSize="small" />}
                onClick={onLogout}
                sx={{
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  px: { xs: 1.25, sm: 1.5 },
                  borderColor: 'divider',
                  color: 'text.secondary',
                  '&:hover': { borderColor: 'text.secondary', color: 'text.primary' },
                }}
              >
                Logout
              </Button>
            </Stack>
          ) : (
            <Button
              variant="contained"
              size="small"
              startIcon={<LoginIcon fontSize="small" />}
              onClick={() => onOpenAuth('login')}
              sx={{ px: { xs: 1.75, sm: 2 }, flexShrink: 0, whiteSpace: 'nowrap' }}
            >
              Login
            </Button>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
