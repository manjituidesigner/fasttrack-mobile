import type { NavItem } from '../../../types/common';
import type { AuthUser, Permission, RoleCategory } from '../types/auth.types';

export const ROLE_GROUPS: Record<Exclude<RoleCategory, 'UNKNOWN'>, readonly string[]> = {
  SUPER_ADMIN: ['SADM', 'ADCO'],
  ADMIN: ['ADMN', 'CEOB', 'ACEO', 'JCEO', 'DIRC', 'SCRD', 'DCRD', 'SSOF', 'DSOF'],
  DEPT_HEAD: ['RDHD', 'POHD', 'CMBR', 'EXEC'],
  OFFICER: [
    'GMDC', 'RMGR', 'ARMG', 'WMGR', 'CHEN', 'FDOF', 'NOFD', 'INOF',
    'PSIC', 'IPBF', 'DMSR', 'SMSR', 'DTPS', 'STPS', 'CTPS', 'MTPS',
    'ATPS', 'XENS', 'XENR', 'SDOS', 'COMM', 'DDIR', 'PSLG', 'EOLG',
    'SPDS', 'DTHQ', 'STHQ', 'SDM', 'SSP', 'DSP', 'ACOF', 'ACSP',
    'CSOP', 'CMOP', 'BFRI', 'PINU', 'NRPT', 'IPRP', 'NVSR', 'PDCR',
    'PICA', 'ARCT', 'ADSR',
  ],
  INVESTOR: ['INVT'],
};

export function hasRole(user: AuthUser | null, allowed: Array<RoleCategory | string>): boolean {
  if (!user) return false;
  if (allowed.length === 0) return true;
  if (allowed.includes(user.roleCategory)) return true;
  return user.roles.some((r) => allowed.includes(r));
}

export function hasPermission(user: AuthUser | null, required: Permission[]): boolean {
  if (!user) return false;
  if (required.length === 0) return true;
  return required.every((perm) => user.permissions.includes(perm));
}

export function getHomeRouteForRole(user: AuthUser | null): string {
  if (!user) return '/login';
  if (user.roleCategory === 'INVESTOR') {
    return '/unauthorized';
  }
  if (user.roleCategory === 'SUPER_ADMIN' || user.roles.includes('ADMN')) {
    return '/super-admin';
  }
  return '/profile';
}

export function getAuthorizedNavItems(user: AuthUser | null): NavItem[] {
  if (!user) return [];

  const items: NavItem[] = [
    { key: 'profile', label: 'Profile', href: '/profile', iconName: 'LayoutDashboard' },
  ];

  if (hasPermission(user, ['view:applications'])) {
    items.push({
      key: 'applications',
      label: 'Applications',
      href: '/profile',
      iconName: 'FileText',
    });
  }

  if (hasPermission(user, ['assign:officers'])) {
    items.push({
      key: 'officers',
      label: 'Officers',
      href: '/profile',
      iconName: 'Users',
    });
  }

  if (hasPermission(user, ['manage:users'])) {
    items.push({
      key: 'settings',
      label: 'Admin',
      href: '/profile',
      iconName: 'Settings',
    });
  }

  return items;
}
