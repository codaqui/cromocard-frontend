export const albumShareKeys = {
  all: ['album-share'] as const,
  share: (albumId: string) => [...albumShareKeys.all, 'me', albumId] as const,
  shared: (username: string, albumId: string) =>
    [...albumShareKeys.all, 'shared', username, albumId] as const,
};
