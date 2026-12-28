import { Link } from 'react-router-dom';
import { CountBadge } from './CountBadge';
import { Icon, type IconName } from './Icon';
import { Logo } from './Logo';

export interface NavItem {
  icon: IconName;
  label: string;
  href?: string;
  /** For items that do something instead of opening a page: Notifications, Log out. */
  onSelect?: () => void;
  current?: boolean;
  /** Unread count, on Notifications only. */
  unread?: number;
  /** What onSelect opens: its id, and if it is open now. */
  opens?: { id: string; open: boolean };
}

export interface SidebarProps {
  /** Name of the open workspace. */
  title: string;
  homeHref: string;
  groups: { label: string; showLabel?: boolean; items: NavItem[] }[];
  /** Sits at the bottom: Admin panel for admins, Profile, Log out. */
  account: NavItem[];
}

function Item({ icon, label, href, onSelect, current, unread = 0, opens }: NavItem) {
  const inside = (
    <>
      <Icon name={icon} />
      <span className="jc-nav__label">{label}</span>
      <CountBadge count={unread} label="unread" />
    </>
  );
  return href ? (
    <Link className="jc-nav__item" to={href} aria-current={current ? 'page' : undefined}>{inside}</Link>
  ) : (
    <button type="button" className="jc-nav__item" aria-expanded={opens?.open} aria-controls={opens?.id} onClick={onSelect}>{inside}</button>
  );
}

export function Sidebar({ title, homeHref, groups, account }: SidebarProps) {
  return (
    <aside className="jc-sidebar">
      <Link className="jc-sidebar__home" to={homeHref}><Logo /><span className="jc-nav__label">{title}</span></Link>
      {groups.map((group) => (
        <nav key={group.label} className="jc-nav" aria-label={group.label}>
          {group.showLabel && <span className="jc-nav__group" aria-hidden="true">{group.label}</span>}
          {group.items.map((item) => <Item key={item.label} {...item} />)}
        </nav>
      ))}
      <nav className="jc-nav jc-nav--end" aria-label="Account">
        {account.map((item) => <Item key={item.label} {...item} />)}
      </nav>
    </aside>
  );
}
