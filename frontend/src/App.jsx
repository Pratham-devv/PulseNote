import { useState, useRef, useCallback } from 'react';
import { Box } from '@mui/material';
import { useAuth } from './context/AuthContext';
import { useNotification } from './context/NotificationContext';
import Navbar from './components/layout/Navbar';
import BottomNav from './components/layout/BottomNav';
import AuthModal from './components/auth/AuthModal';
import FeedPage from './pages/FeedPage';
import AccountPage from './pages/AccountPage';
import LoginPage from './pages/LoginPage';

export default function App() {
  const { user, logout } = useAuth();
  const { notify } = useNotification();

  const [activePage, setActivePage] = useState('feed');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState('login');
  const createInputRef = useRef(null);

  const openAuthModal = useCallback((tab = 'login') => {
    setAuthTab(tab);
    setAuthModalOpen(true);
  }, []);

  const goToFeed = useCallback(() => {
    setActivePage('feed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    setActivePage('feed');
    notify('You have been logged out.', 'info');
  }, [logout, notify]);

  const handleBottomNavChange = (value) => {
    if (value === 'feed') {
      goToFeed();
    } else if (value === 'create') {
      setActivePage('feed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (!user) {
        openAuthModal('login');
      } else {
        setTimeout(() => createInputRef.current?.focus(), 200);
      }
    } else if (value === 'account') {
      setActivePage(user ? 'account' : 'login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        pb: { xs: 'calc(76px + env(safe-area-inset-bottom))', md: 6 },
      }}
    >
      <Navbar
        user={user}
        onOpenAuth={openAuthModal}
        onLogout={handleLogout}
        onLogoClick={goToFeed}
        onAccountClick={() => setActivePage('account')}
      />

      <Box
        component="main"
        sx={{
          width: '100%',
          maxWidth: 600,
          mx: 'auto',
          px: { xs: 1.5, sm: 2 },
          pt: { xs: 2, sm: 3 },
        }}
      >
        {activePage === 'feed' && (
          <FeedPage onRequireAuth={openAuthModal} createInputRef={createInputRef} />
        )}
        {activePage === 'account' && (
          <AccountPage
            user={user}
            onBackToFeed={goToFeed}
            onLogout={handleLogout}
            onOpenAuth={openAuthModal}
          />
        )}
        {activePage === 'login' && (
          <LoginPage initialTab={authTab} onSuccess={goToFeed} onBackToFeed={goToFeed} />
        )}
      </Box>

      <BottomNav
        value={activePage === 'login' ? 'account' : activePage}
        onChange={handleBottomNavChange}
        isAuthenticated={Boolean(user)}
      />

      <AuthModal
        open={authModalOpen}
        initialTab={authTab}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(msg) => notify(msg, 'success')}
      />
    </Box>
  );
}
