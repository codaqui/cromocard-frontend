import { useState } from 'react';

import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { FilterPills } from '@/components/FilterPills/FilterPills';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Select } from '@/components/Select/Select';
import { TextField } from '@/components/TextField/TextField';
import { Toast } from '@/components/Toast/Toast';
import { paths } from '@/routes/paths';
import { cn } from '@/utils/cn';

import {
  ALL_CATEGORIES,
  albumsInCategory,
  albumsMatching,
  categoryTabsOf,
} from '../../collection.albums';
import { albumsLabels, albumsSortLabels } from '../../collection.labels';
import { useCollectionSummary, useMyAlbums } from '../../collection.queries';
import { ALBUMS_SORTS, type AlbumsSort, type CollectionAlbum } from '../../collection.types';
import { AlbumsIndicators } from '../../components/AlbumsIndicators/AlbumsIndicators';
import { AlbumsPrompt } from '../../components/AlbumsPrompt/AlbumsPrompt';
import { CollectionAlbumCard } from '../../components/CollectionAlbumCard/CollectionAlbumCard';
import { useAlbumRemovedNotice } from '../../hooks/useAlbumRemovedNotice';
import { ShareCollectionButton } from '../../sharing/components/ShareCollectionButton/ShareCollectionButton';
import styles from './MyAlbumsPage.module.css';

const SORT_OPTIONS = ALBUMS_SORTS.map((sort) => ({ value: sort, label: albumsSortLabels[sort] }));
const SEARCH_MAX_LENGTH = 160;

function isAlbumsSort(value: string): value is AlbumsSort {
  return (ALBUMS_SORTS as readonly string[]).includes(value);
}

function HeaderActions() {
  return (
    <div className={styles.actions}>
      <ShareCollectionButton className={cn(styles.withIcon, styles.share)}>
        <Icon name="shareOutline" size={18} />
        {albumsLabels.share}
      </ShareCollectionButton>
      <ButtonLink to={paths.albumRequest} className={styles.withIcon}>
        <Icon name="addCircle" size={18} />
        {albumsLabels.request}
      </ButtonLink>
    </div>
  );
}

function PageHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <p className={styles.eyebrow}>
          <span className={styles.eyebrowIcon}>
            <Icon name="bookOutline" size={18} />
          </span>
          {albumsLabels.eyebrow}
        </p>
        <h1 className={styles.title}>{albumsLabels.title}</h1>
      </div>
      <HeaderActions />
      <p className={styles.subtitle}>{albumsLabels.subtitle}</p>
    </header>
  );
}

function SummaryIndicators() {
  const { data } = useCollectionSummary();
  return data ? <AlbumsIndicators summary={data} /> : null;
}

interface AlbumsToolbarProps {
  albums: CollectionAlbum[];
  category: string;
  onCategoryChange: (id: string) => void;
}

function tabsOf(albums: CollectionAlbum[]) {
  const tabs = categoryTabsOf(albums).map(({ id, name, count }) => ({
    id,
    label: albumsLabels.category(name, count),
  }));
  return [{ id: ALL_CATEGORIES, label: albumsLabels.allCategories(albums.length) }, ...tabs];
}

function CategoryTabs({ albums, category, onCategoryChange }: AlbumsToolbarProps) {
  return (
    <div className={styles.tabs}>
      <FilterPills
        label={albumsLabels.categoriesLabel}
        items={tabsOf(albums)}
        active={category}
        onChange={onCategoryChange}
        variant="rounded"
      />
    </div>
  );
}

function AlbumSearchField({
  value,
  onChange,
}: {
  value: string;
  onChange: (text: string) => void;
}) {
  return (
    <div className={styles.search}>
      <TextField
        label={albumsLabels.search}
        hideLabel
        icon="search"
        type="search"
        maxLength={SEARCH_MAX_LENGTH}
        placeholder={albumsLabels.search}
        className={styles.searchInput}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function SortSelect({ sort, onChange }: { sort: AlbumsSort; onChange: SortProps['onSortChange'] }) {
  return (
    <div className={styles.sort}>
      <Select
        label={albumsLabels.sortLabel}
        hideLabel
        options={SORT_OPTIONS}
        value={sort}
        onChange={(event) => isAlbumsSort(event.target.value) && onChange(event.target.value)}
      />
    </div>
  );
}

function RequestAlbumLink() {
  return (
    <ButtonLink to={paths.albumRequest} variant="secondary" className={styles.withIcon}>
      <Icon name="addBox" size={18} />
      {albumsLabels.request}
    </ButtonLink>
  );
}

function RequestPrompt() {
  return (
    <AlbumsPrompt
      icon="editNote"
      title={albumsLabels.requestTitle}
      message={albumsLabels.requestMessage}
    >
      <RequestAlbumLink />
    </AlbumsPrompt>
  );
}

function EmptyAlbums() {
  return (
    <AlbumsPrompt
      icon="editNote"
      title={albumsLabels.emptyTitle}
      message={albumsLabels.emptyMessage}
    >
      <ButtonLink to={paths.search}>{albumsLabels.browseCatalog}</ButtonLink>
      <RequestAlbumLink />
    </AlbumsPrompt>
  );
}

function SearchResults({ albums, search }: { albums: CollectionAlbum[]; search: string }) {
  if (albums.length === 0) return <EmptyState title={albumsLabels.noAlbumsFound(search.trim())} />;
  return <AlbumsGrid albums={albums} />;
}

function AlbumsGrid({ albums }: { albums: CollectionAlbum[] }) {
  return (
    <ul className={styles.grid}>
      {albums.map((album) => (
        <li key={album.albumId}>
          <CollectionAlbumCard album={album} />
        </li>
      ))}
    </ul>
  );
}

interface SortProps {
  sort: AlbumsSort;
  onSortChange: (sort: AlbumsSort) => void;
}

function AlbumsList({ albums, sort, onSortChange }: SortProps & { albums: CollectionAlbum[] }) {
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [search, setSearch] = useState('');

  return (
    <section className={styles.albums} aria-label={albumsLabels.title}>
      <div className={styles.toolbar}>
        <CategoryTabs albums={albums} category={category} onCategoryChange={setCategory} />
        <div className={styles.controls}>
          <AlbumSearchField value={search} onChange={setSearch} />
          <SortSelect sort={sort} onChange={onSortChange} />
        </div>
      </div>
      <SearchResults
        albums={albumsMatching(albumsInCategory(albums, category), search)}
        search={search}
      />
      <RequestPrompt />
    </section>
  );
}

function AlbumsContent({ sort, onSortChange }: SortProps) {
  const { data, isPending, isError, error } = useMyAlbums(sort);

  if (isPending) return <LoadingState />;
  if (isError) return <ErrorState message={error.message} />;
  if (data.length === 0) return <EmptyAlbums />;
  return <AlbumsList albums={data} sort={sort} onSortChange={onSortChange} />;
}

function AlbumRemovedToast() {
  const notice = useAlbumRemovedNotice();
  return <Toast message={notice.message} onDismiss={notice.dismiss} />;
}

export function MyAlbumsPage() {
  const [sort, setSort] = useState<AlbumsSort>('recent');

  return (
    <div className={styles.page}>
      <PageHeader />
      <SummaryIndicators />
      <AlbumsContent sort={sort} onSortChange={setSort} />
      <AlbumRemovedToast />
    </div>
  );
}
