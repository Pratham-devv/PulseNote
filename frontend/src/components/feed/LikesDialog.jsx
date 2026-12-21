import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Stack,
} from '@mui/material';
import { CloseRounded as CloseIcon, FavoriteRounded as HeartIcon } from '@mui/icons-material';
import { getInitials, getAvatarColor } from '../../utils/formatters';

export default function LikesDialog({ open, onClose, likes = [] }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid',
          borderColor: 'divider',
          py: 1.5,
          px: 2.5,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <HeartIcon sx={{ color: 'secondary.main', fontSize: 20 }} />
          <Typography variant="subtitle1" fontWeight={700}>
            Likes ({likes.length})
          </Typography>
        </Stack>
        <IconButton size="small" onClick={onClose} aria-label="Close likes dialog">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, maxHeight: 360 }}>
        {likes.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>
            No likes yet. Be the first to like this post!
          </Typography>
        ) : (
          <List disablePadding>
            {likes.map((like, idx) => (
              <ListItem
                key={`${like.userId}-${idx}`}
                divider={idx < likes.length - 1}
                sx={{ px: 2.5, py: 1.25 }}
              >
                <ListItemAvatar sx={{ minWidth: 48 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      bgcolor: getAvatarColor(like.username),
                    }}
                  >
                    {getInitials(like.username)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  sx={{ minWidth: 0 }}
                  primary={
                    <Typography variant="body2" fontWeight={600} color="text.primary" noWrap>
                      {like.username}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
}
