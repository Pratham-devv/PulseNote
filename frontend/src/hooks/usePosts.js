import { useState, useEffect, useCallback } from 'react';
import { postsAPI } from '../services/api';
import { FEED_PAGE_LIMIT } from '../constants/config';

/**
 * Manages feed posts, cursor-based pagination, and optimistic
 * like/comment updates with automatic rollback on failure.
 */
export function usePosts({ user, onNotify, onRequireAuth }) {
  const [posts, setPosts] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const loadInitialPosts = useCallback(async () => {
    setInitialLoading(true);
    setFetchError('');
    try {
      const { data } = await postsAPI.getPosts({ limit: FEED_PAGE_LIMIT });
      setPosts(data.posts || []);
      setNextCursor(data.nextCursor || null);
      setHasMore(Boolean(data.hasMore));
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Could not load posts. The server may be waking up — please try again.';
      setFetchError(msg);
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialPosts();
  }, [loadInitialPosts]);

  const loadMorePosts = useCallback(async () => {
    if (!hasMore || !nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const { data } = await postsAPI.getPosts({ cursor: nextCursor, limit: FEED_PAGE_LIMIT });
      setPosts((prev) => {
        const existingIds = new Set(prev.map((p) => p._id));
        const freshPosts = (data.posts || []).filter((p) => !existingIds.has(p._id));
        return [...prev, ...freshPosts];
      });
      setNextCursor(data.nextCursor || null);
      setHasMore(Boolean(data.hasMore));
    } catch {
      onNotify('Failed to load more posts.', 'error');
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, nextCursor, loadingMore, onNotify]);

  const prependPost = useCallback((newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  }, []);

  const toggleLike = useCallback(
    async (postId) => {
      if (!user) {
        onRequireAuth('login');
        return;
      }

      let previousLikes = null;

      // Optimistic toggle (captures only this post's prior likes for race-safe rollback)
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          previousLikes = post.likes || [];
          const alreadyLiked = previousLikes.some(
            (l) => String(l.userId) === String(user.id)
          );
          const updatedLikes = alreadyLiked
            ? previousLikes.filter((l) => String(l.userId) !== String(user.id))
            : [...previousLikes, { userId: user.id, username: user.username }];
          return { ...post, likes: updatedLikes };
        })
      );

      try {
        const { data } = await postsAPI.toggleLike(postId);
        setPosts((prev) =>
          prev.map((post) => (post._id === postId ? { ...post, likes: data.likes } : post))
        );
      } catch (err) {
        if (previousLikes !== null) {
          setPosts((prev) =>
            prev.map((post) => (post._id === postId ? { ...post, likes: previousLikes } : post))
          );
        }
        onNotify(err.response?.data?.message || 'Failed to update like.', 'error');
      }
    },
    [user, onRequireAuth, onNotify]
  );

  const addComment = useCallback(
    async (postId, text) => {
      if (!user) {
        onRequireAuth('login');
        return false;
      }

      const tempId = `temp-${Date.now()}`;
      const optimisticComment = {
        _id: tempId,
        userId: user.id,
        username: user.username,
        text,
        createdAt: new Date().toISOString(),
        optimistic: true,
      };

      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? { ...post, comments: [...(post.comments || []), optimisticComment] }
            : post
        )
      );

      try {
        const { data } = await postsAPI.addComment(postId, text);
        setPosts((prev) =>
          prev.map((post) => (post._id === postId ? { ...post, comments: data.comments } : post))
        );
        return true;
      } catch (err) {
        setPosts((prev) =>
          prev.map((post) =>
            post._id === postId
              ? { ...post, comments: (post.comments || []).filter((c) => c._id !== tempId) }
              : post
          )
        );
        onNotify(err.response?.data?.message || 'Failed to post comment.', 'error');
        return false;
      }
    },
    [user, onRequireAuth, onNotify]
  );

  return {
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
  };
}
