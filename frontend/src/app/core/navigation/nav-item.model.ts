export interface NavItem {
  text: string;
  link?: string;
  icon?: string;
  group?: boolean;
  /** Single permission or any-of list required to show this item */
  permission?: string | string[];
  children?: NavItem[];
}

export interface SettingsNavItem {
  label: string;
  link: string;
  icon: string;
  permission: string;
}
