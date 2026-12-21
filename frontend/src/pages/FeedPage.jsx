import { Stack, Box, Button, Typography, Paper, CircularProgress } from '@mui/material';
import {
  RefreshRounded as RefreshIcon,
  ExpandMoreRounded as LoadMoreIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { usePosts } from '../hooks/usePosts';
import CreatePostCard from '../components/feed/CreatePostCard';
import PostCard from '../components/feed/PostCard';
import PostSkeleton from '../components/feed/PostSkeleton';

export default function FeedPage({ onRequireAuth, createInputRef }) {
  const { user } = useAuth();
  const { notify } = useNotification();

  const {
    posts,
    hasMore,
    initialLoading,
    loadingMore,
    fetchError,
    loadInitialPosts,
    loadMorePosts,
    prependPost,
    toggleLike,
    addComment,
  } = usePosts({ user, onNotify: notify, onRequireAuth });

  return (
    <Stack spacing={2.25}>
      <CreatePostCard
        user={user}
        onPostCreated={prependPost}
        onRequireAuth={onRequireAuth}
        onNotify={notify}
        inputRef={createInputRef}
      />

      {initialLoading ? (
        <Stack spacing={2.25}>
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </Stack>
      ) : fetchError ? (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: 'center',
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="subtitle1" fontWeight={600} mb={0.5}>
            Unable to load feed
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            {fetchError}
          </Typography>
          <Button variant="contained" startIcon={<RefreshIcon />} onClick={loadInitialPosts}>
            Retry
          </Button>
        </Paper>
      ) : posts.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 5,
            textAlign: 'center',
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h6" mb={0.5}>
            No posts yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Be the first to share something with the community!
          </Typography>
        </Paper>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              onToggleLike={toggleLike}
              onAddComment={addComment}
              onRequireAuth={onRequireAuth}
            />
          ))}

          {hasMore ? (
            <Box sx={{ textAlign: 'center', pt: 0.5 }}>
              <Button
                variant="outlined"
                onClick={loadMorePosts}
                disabled={loadingMore}
                startIcon={loadingMore ? <CircularProgress size={16} /> : <LoadMoreIcon />}
                sx={{
                  px: 3.5,
                  py: 1,
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                  '&:hover': { borderColor: 'primary.main' },
                }}
              >
                {loadingMore ? 'Loading...' : 'Load More'}
              </Button>
            </Box>
          ) : (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ textAlign: 'center', py: 1 }}
            >
              You&apos;re all caught up!
            </Typography>
          )}
        </>
      )}
    </Stack>
  );
}
