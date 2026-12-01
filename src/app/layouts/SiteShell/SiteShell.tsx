import { useId } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';

import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { Header } from '@/components/Header/Header';
import { Icon } from '@/components/Icon/Icon';
import { NavItem } from '@/components/NavItem/NavItem';
import { SearchBar, type SearchQuery } from '@/components/SearchBar/SearchBar';
import { UserMenu } from '@/components/UserMenu/UserMenu';
import {
  CreateListingTrigger,
  NOT_READY_REASON,
  useCanPublishListing,
  useStripeOnboarding,
} from '@/features/marketplace';
import { useApplyAccessibility } from '@/features/accessibility';
import { NotificationBell, NotificationToasts } from '@/features/notifications';
import { roleLabels, useMe } from '@/features/users';
import { useAuth } from '@/hooks/useAuth';
import { useSignOut } from '@/hooks/useSignOut';
import { paths, searchPathFor } from '@/routes/paths';
import type { UserRole } from '@/types/authenticated-user';
import { cn } from '@/utils/cn';

import styles from './SiteShell.module.css';
import {
  mainMenuFor,
  menuGroupsFor,
  searchScopes,
  siteSecondaryMenu,
  visitorMainMenu,
  visitorSecondaryMenu,
} from './siteMenu';
import { SiteFooter } from './SiteFooter/SiteFooter';

function useAccountName(role: UserRole) {
  const { data } = useMe();
  const name = data?.name ?? roleLabels[role];
  return { name, initial: data ? name.trim().charAt(0).toUpperCase() : undefined };
}

function ProfileAvatar({ role }: { role: UserRole }) {
  const { initial } = useAccountName(role);
  return <>{initial ?? <Icon name="person" size={14} />}</>;
}

function ProfileItem() {
  const { user } = useAuth();

  return (
    <NavLink
      to={paths.profile}
      className={({ isActive }) => cn(styles.profile, isActive && styles.profileActive)}
    >
      <span className={styles.profileAvatar} aria-hidden="true">
        {user ? <ProfileAvatar role={user.role} /> : <Icon name="person" size={14} />}
      </span>
      Perfil
      <span className={styles.chevron} aria-hidden="true">
        <Icon name="chevronRight" size={16} />
      </span>
    </NavLink>
  );
}

function MenuGroups({ role }: { role?: UserRole }) {
  const labelId = useId();

  return menuGroupsFor(role).map((group) => (
    <div key={group.label} className={styles.group} role="group" aria-labelledby={labelId}>
      <hr className={styles.divider} />
      <p id={labelId} className={styles.menuGroup}>
        {group.label}
      </p>
      {group.items.map((item) => (
        <NavItem key={item.to} to={item.to} icon={item.icon} end={item.end}>
          {item.label}
        </NavItem>
      ))}
    </div>
  ));
}

type MenuItems = typeof visitorMainMenu;

function MenuItemsList({ items }: { items: MenuItems }) {
  return items.map((item) => (
    <NavItem key={item.to} to={item.to} icon={item.icon} end={item.end}>
      {item.label}
    </NavItem>
  ));
}

function VisitorMenu() {
  return (
    <nav className={styles.sidebar} aria-label="Menu principal">
      <MenuItemsList items={visitorMainMenu} />
      <hr className={styles.divider} />
      <MenuItemsList items={visitorSecondaryMenu} />
    </nav>
  );
}

function SiteMenu() {
  const { user } = useAuth();

  if (!user) return <VisitorMenu />;
  return (
    <nav className={styles.sidebar} aria-label="Menu principal">
      <MenuItemsList items={mainMenuFor(user.role)} />
      <MenuGroups role={user.role} />
      <ProfileItem />
      <hr className={styles.divider} />
      <MenuItemsList items={siteSecondaryMenu} />
    </nav>
  );
}

function GuestActions() {
  return (
    <div className={styles.guest}>
      <ButtonLink to={paths.login} variant="secondary">
        Entrar
      </ButtonLink>
      <ButtonLink to={paths.register}>Criar conta grátis</ButtonLink>
    </div>
  );
}

function useAccountActions(role: UserRole) {
  const navigate = useNavigate();
  const signOut = useSignOut();
  const backoffice = {
    label: 'BackOffice',
    icon: 'dashboard' as const,
    onSelect: () => void navigate(paths.backoffice.root),
  };

  return [
    { label: 'Meu perfil', icon: 'person' as const, onSelect: () => void navigate(paths.profile) },
    ...(role === 'ADMIN' ? [backoffice] : []),
    { label: 'Sair', icon: 'logout' as const, onSelect: signOut },
  ];
}

const goTo = (url: string) => window.location.assign(url);

function NotReadyReason({ id }: { id: string }) {
  return (
    <span id={id} className={styles.srOnly}>
      {NOT_READY_REASON}
    </span>
  );
}

function CreateListingButton() {
  const canPublish = useCanPublishListing();
  const reasonId = useId();
  const onboarding = useStripeOnboarding(goTo);

  return (
    <>
      <CreateListingTrigger
        label="Criar Anúncio"
        icon="add"
        variant="secondary"
        className={styles.createListing}
        canPublish={canPublish}
        notReadyReason={NOT_READY_REASON}
        reasonId={reasonId}
        onConnectAccount={() => onboarding.mutate()}
      />
      {!canPublish && <NotReadyReason id={reasonId} />}
    </>
  );
}

const hasNotifications = (role?: UserRole) => role === 'CUSTOMER' || role === 'SELLER';

function AccountArea({ role }: { role: UserRole }) {
  const actions = useAccountActions(role);
  const { name, initial } = useAccountName(role);

  return (
    <>
      {role === 'SELLER' && <CreateListingButton />}
      {hasNotifications(role) && <NotificationBell className={styles.iconButton} />}
      <UserMenu name={name} initial={initial} avatarFirst actions={actions} />
    </>
  );
}

function SiteTopbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const search = ({ term, scope }: SearchQuery) => void navigate(searchPathFor(term, scope));

  return (
    <Header homePath={paths.home}>
      <SearchBar
        scopes={searchScopes}
        label="Buscar cartas, álbuns, usuários e grupos"
        onSearch={search}
      />
      {user ? <AccountArea role={user.role} /> : <GuestActions />}
    </Header>
  );
}

function VisitorFooter() {
  const { user } = useAuth();
  return user ? null : <SiteFooter />;
}

function RealtimeNotifications() {
  const { user } = useAuth();
  return hasNotifications(user?.role) ? <NotificationToasts /> : null;
}

export function SiteShell() {
  useApplyAccessibility();
  return (
    <div className={styles.shell} data-theme="site">
      <SiteTopbar />
      <div className={styles.body}>
        <SiteMenu />
        <main className={styles.content}>
          <Outlet />
          <VisitorFooter />
        </main>
      </div>
      <RealtimeNotifications />
    </div>
  );
}
