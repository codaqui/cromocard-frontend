import type { InfiniteData } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import type { PaginatedResponse } from '@/types/api';

import { LoadMore } from '../../../components/NotificationList/NotificationList';
import { favoritesTexts as t } from '../../favorites.labels';

interface PagedFavorites<T> {
  data?: InfiniteData<PaginatedResponse<T>>;
  isError: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => Promise<unknown>;
}

interface FavoritesResultsProps<T> {
  list: PagedFavorites<T>;
  children: (favorites: T[]) => ReactNode;
}

function MoreFavorites<T>({ list }: { list: PagedFavorites<T> }) {
  if (!list.hasNextPage) return null;
  return <LoadMore isLoading={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()} />;
}

export function FavoritesResults<T>({ list, children }: FavoritesResultsProps<T>) {
  if (list.data)
    return (
      <>
        {children(list.data.pages.flatMap(({ data }) => data))}
        <MoreFavorites list={list} />
      </>
    );
  if (list.isError) return <ErrorState title={t.loadError} message="" />;
  return <LoadingState message={t.loading} />;
}
