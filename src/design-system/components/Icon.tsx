import {
  IconBriefcase, IconChartBar, IconChevronDown, IconChevronRight, IconCrown, IconDots, IconFolder, IconHistory, IconInbox,
  IconLayoutKanban, IconLogout, IconPencil, IconPlus, IconSearch, IconSettings, IconTrash, IconUser, IconUsers, IconX,
} from '@tabler/icons-react';

/** The icons of the app. To use another one, add it here first. */
const ICONS = {
  'inbox': IconInbox,
  'layout-kanban': IconLayoutKanban,
  'folder': IconFolder,
  'user': IconUser,
  'users': IconUsers,
  'settings': IconSettings,
  'logout': IconLogout,
  'plus': IconPlus,
  'trash': IconTrash,
  'search': IconSearch,
  'history': IconHistory,
  'chart-bar': IconChartBar,
  'chevron-right': IconChevronRight,
  'chevron-down': IconChevronDown,
  'x': IconX,
  'pencil': IconPencil,
  'crown': IconCrown,
  'dots': IconDots,
  'briefcase': IconBriefcase,
};

export type IconName = keyof typeof ICONS;

export interface IconProps {
  name: IconName;
  /** Pixels. 16 in navigation and icon buttons, 14 inside a text button. */
  size?: number;
}

export function Icon({ name, size = 16 }: IconProps) {
  const TablerIcon = ICONS[name];
  return <TablerIcon className="jc-icon" size={size} stroke={1.75} aria-hidden="true" />;
}
