import { ListingCard } from '@/components/ListingCard/ListingCard';

import { searchLabels } from '../../search.labels';
import type { GroupResult, SearchSummary, SearchTab } from '../../search.types';
import { AlbumResultCard } from '../AlbumResultCard/AlbumResultCard';
import { GroupResultCard } from '../GroupResultCard/GroupResultCard';
import { ResultsGrid } from '../ResultsGrid/ResultsGrid';
import { SearchSection } from '../SearchSection/SearchSection';
import { UserResultCard } from '../UserResultCard/UserResultCard';
import styles from './AllResults.module.css';

interface AllResultsProps {
  summary: SearchSummary;
  onSelectTab: (tab: SearchTab) => void;
  onJoin: (group: GroupResult) => void;
}

const { sections } = searchLabels;

function GroupsAndAlbums({ summary, onSelectTab, onJoin }: AllResultsProps) {
  const { groups, albums } = summary;
  if (groups.length === 0 && albums.length === 0) return null;
  return (
    <SearchSection
      title={sections.groupsAndAlbums}
      seeAllLabel={searchLabels.seeAll}
      onSeeAll={() => onSelectTab(groups.length > 0 ? 'grupos' : 'albuns')}
    >
      <ul className={styles.pairs} aria-label={sections.groupsAndAlbums}>
        {groups.map((group) => (
          <li key={group.id}>
            <GroupResultCard group={group} onJoin={onJoin} />
          </li>
        ))}
        {albums.map((album) => (
          <li key={album.id}>
            <AlbumResultCard album={album} />
          </li>
        ))}
      </ul>
    </SearchSection>
  );
}

function Listings({ summary, onSelectTab }: Omit<AllResultsProps, 'onJoin'>) {
  if (summary.listings.length === 0) return null;
  return (
    <SearchSection
      title={sections.listings}
      seeAllLabel={searchLabels.seeAllFeminine}
      onSeeAll={() => onSelectTab('cartas')}
    >
      <ResultsGrid
        label={sections.listings}
        items={summary.listings}
        keyOf={(listing) => listing.id}
        renderItem={(listing) => <ListingCard listing={listing} />}
      />
    </SearchSection>
  );
}

function Users({ summary, onSelectTab }: Omit<AllResultsProps, 'onJoin'>) {
  if (summary.users.length === 0) return null;
  return (
    <SearchSection
      title={sections.users}
      seeAllLabel={searchLabels.seeAll}
      onSeeAll={() => onSelectTab('usuarios')}
    >
      <ResultsGrid
        label={sections.users}
        columns={2}
        items={summary.users}
        keyOf={(user) => user.id}
        renderItem={(user) => <UserResultCard user={user} />}
      />
    </SearchSection>
  );
}

export function AllResults(props: AllResultsProps) {
  return (
    <div className={styles.all}>
      <Listings summary={props.summary} onSelectTab={props.onSelectTab} />
      <Users summary={props.summary} onSelectTab={props.onSelectTab} />
      <GroupsAndAlbums {...props} />
    </div>
  );
}
