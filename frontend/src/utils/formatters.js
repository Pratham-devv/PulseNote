const AVATAR_PALETTE = [
  '#3B5BDB',
  '#0CA678',
  '#F08C00',
  '#E64980',
  '#7048E8',
  '#1098AD',
  '#E8590C',
  '#2F9E44',
];

/**
 * Generates up to 2 uppercase initials from a username.
 */
export const getInitials = (username = '') => {
  const trimmed = String(username || '').trim();
  if (!trimmed) return '?';
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
};

/**
 * Deterministically picks a pleasant accent color for a username.
 */
export const getAvatarColor = (username = '') => {
  const safeName = String(username || '');
  let hash = 0;
  for (let i = 0; i < safeName.length; i += 1) {
    hash = safeName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
};

/**
 * Formats an ISO date string into a concise relative timestamp (e.g. "2m ago", "3h ago").
 */
export const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (Number.isNaN(diffSeconds) || diffSeconds < 10) return 'Just now';
  if (diffSeconds < 60) return `${diffSeconds}s ago`;

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
};
