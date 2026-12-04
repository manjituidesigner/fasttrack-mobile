import type { AuthUser, Permission, RoleCategory } from '../../auth/types/auth.types';

export interface DashboardSummary {
  totalDepartments: number;
  activeDepartments: number;
  totalAdmins: number;
  totalOfficers: number;
  activeUsers: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
}

export interface DepartmentStat {
  id: number;
  departmentname: string;
  abbreviation: string;
  isenabled: boolean;
  officer_count: number;
}

export interface SuperAdminDashboardData {
  summary: DashboardSummary;
  departmentStats: DepartmentStat[];
  recentActivities: AuthUser[];
}

export interface Department extends Record<string, unknown> {
  id: number;
  departmentname: string;
  abbreviation: string;
  isenabled: boolean;
  departmentstatus?: string;
  officer_count?: number;
}

export interface ManagedUser extends AuthUser, Record<string, unknown> {
  isenabled: boolean;
}

export interface RoleGroupEntry {
  category: RoleCategory;
  permissions: Permission[];
  roles: Array<{ code: string; userCount: number }>;
}

export interface RolesOverviewData {
  groups: RoleGroupEntry[];
  allPermissions: Permission[];
}

export type MasterType = 'designations' | 'districts' | 'statuses';

export type ExtendedMasterType =
  | 'banks'
  | 'sectors'
  | 'holidays'
  | 'boilertypes'
  | 'boilererectors'
  | 'subdistricts'
  | 'subtehsils';

export type PortalContentType = 'news' | 'notifications';

export interface MisDashboardRequest {
  stepperId?: number;
  fDate?: string;
  tDate?: string;
  districtId?: number;
  departmentId?: number[];
  disttStateId?: number;
  sortBy?: number;
  sectorId?: number;
  formId?: number;
}

export interface RbsmDashboardSummary {
  buyers: number;
  exhibitors: number;
  awards: number;
  visitors: number;
}

export interface RbsmDashboardData {
  summary: RbsmDashboardSummary;
  records: Array<Record<string, unknown>>;
}

export interface SearchFiltersData {
  sectors: Array<{ id: number; sectorname: string }>;
  districts: Array<{ districtcode: number; districtname: string }>;
  departments: Array<{ id: number; departmentname: string; abbreviation: string }>;
}

export interface SearchProjectsResponse {
  totalCount: number;
  projects: Array<Record<string, unknown>>;
  processDetails: Array<Record<string, unknown>>;
}
