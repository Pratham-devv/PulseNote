import { Paper, BottomNavigation, BottomNavigationAction } from '@mui/material';
import {
  HomeRounded as FeedIcon,
  AddCircleOutlineRounded as CreateIcon,
  PersonOutlineRounded as AccountIcon,
} from '@mui/icons-material';

export default function BottomNav({ value, onChange, isAuthenticated }) {
  return (
    <Paper
      elevation={3}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        display: { xs: 'block', md: 'none' },
        borderTop: '1px solid',
        borderColor: 'divider',
        borderRadius: 0,
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <BottomNavigation
        value={value}
        onChange={(_event, newValue) => onChange(newValue)}
        showLabels
        sx={{ height: 60 }}
      >
        <BottomNavigationAction label="Feed" value="feed" icon={<FeedIcon />} />
        <BottomNavigationAction label="Create" value="create" icon={<CreateIcon />} />
        <BottomNavigationAction
          label={isAuthenticated ? 'Account' : 'Login'}
          value="account"
          icon={<AccountIcon />}
        />
      </BottomNavigation>
    </Paper>
  );
}
