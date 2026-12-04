import { apiClient } from '../../../services/api/client';
import type { ApiResponse } from '../../../types/common';
import type {
  Department,
  ManagedUser,
  MasterType,
  RolesOverviewData,
  SearchFiltersData,
  SearchProjectsResponse,
  SuperAdminDashboardData,
} from '../types/superAdmin.types';

export interface ListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isenabled?: 'true' | 'false' | '';
  type?: 'admin' | 'officer' | 'all';
  departmentid?: number;
}

export interface DepartmentPayload {
  departmentname: string;
  abbreviation: string;
  isenabled?: boolean;
  departmentstatus?: string;
}

export interface CreateUserPayload {
  username: string;
  firstname: string;
  lastname?: string;
  email: string;
  mobileno?: string;
  password: string;
  roles: string[];
  departmentid?: number | null;
  departmentname?: string | null;
}

export interface UpdateUserPayload {
  firstname?: string;
  lastname?: string;
  mobileno?: string;
  roles?: string[];
  departmentid?: number | null;
  departmentname?: string | null;
}

const BASE = '/api/mobile/v1/super-admin';

export const superAdminService = {
  async getDashboard(): Promise<ApiResponse<SuperAdminDashboardData>> {
    const res = await apiClient.get<ApiResponse<SuperAdminDashboardData>>(`${BASE}/dashboard`);
    return res.data;
  },

  async listDepartments(params: ListQueryParams = {}): Promise<ApiResponse<Department[]>> {
    const res = await apiClient.get<ApiResponse<Department[]>>(`${BASE}/departments`, { params });
    return res.data;
  },

  async createDepartment(payload: DepartmentPayload): Promise<ApiResponse<Department>> {
    const res = await apiClient.post<ApiResponse<Department>>(`${BASE}/departments`, payload);
    return res.data;
  },

  async updateDepartment(id: number, payload: DepartmentPayload): Promise<ApiResponse<Department>> {
    const res = await apiClient.put<ApiResponse<Department>>(`${BASE}/departments/${id}`, payload);
    return res.data;
  },

  async toggleDepartmentStatus(id: number, isenabled: boolean): Promise<ApiResponse<Department>> {
    const res = await apiClient.patch<ApiResponse<Department>>(`${BASE}/departments/${id}/status`, {
      isenabled,
    });
    return res.data;
  },

  async listUsers(params: ListQueryParams = {}): Promise<ApiResponse<ManagedUser[]>> {
    const res = await apiClient.get<ApiResponse<ManagedUser[]>>(`${BASE}/users`, { params });
    return res.data;
  },

  async createUser(payload: CreateUserPayload): Promise<ApiResponse<ManagedUser>> {
    const res = await apiClient.post<ApiResponse<ManagedUser>>(`${BASE}/users`, payload);
    return res.data;
  },

  async updateUser(id: number, payload: UpdateUserPayload): Promise<ApiResponse<ManagedUser>> {
    const res = await apiClient.put<ApiResponse<ManagedUser>>(`${BASE}/users/${id}`, payload);
    return res.data;
  },

  async toggleUserStatus(id: number, isenabled: boolean): Promise<ApiResponse<ManagedUser>> {
    const res = await apiClient.patch<ApiResponse<ManagedUser>>(`${BASE}/users/${id}/status`, {
      isenabled,
    });
    return res.data;
  },

  async listRoles(): Promise<ApiResponse<RolesOverviewData>> {
    const res = await apiClient.get<ApiResponse<RolesOverviewData>>(`${BASE}/roles`);
    return res.data;
  },

  async listMasters(
    type: MasterType,
    params: ListQueryParams = {}
  ): Promise<ApiResponse<Array<Record<string, unknown>>>> {
    const res = await apiClient.get<ApiResponse<Array<Record<string, unknown>>>>(
      `${BASE}/masters/${type}`,
      { params }
    );
    return res.data;
  },

  async createDesignation(payload: {
    designationname: string;
    abbreviation: string;
    desgtype?: string;
  }): Promise<ApiResponse<Record<string, unknown>>> {
    const res = await apiClient.post<ApiResponse<Record<string, unknown>>>(
      `${BASE}/masters/designations`,
      payload
    );
    return res.data;
  },

  async getSearchFilters(): Promise<ApiResponse<SearchFiltersData>> {
    const res = await apiClient.get<ApiResponse<SearchFiltersData>>(`${BASE}/search-projects/filters`);
    return res.data;
  },

  async searchProjects(payload: {
    search: string;
    disStateAll: number;
    sectorId: number;
    project_type: number;
    project_dist: number;
    currentPage?: number;
    limit?: number;
  }): Promise<ApiResponse<SearchProjectsResponse>> {
    const res = await apiClient.post<ApiResponse<SearchProjectsResponse>>(`${BASE}/search-projects`, payload);
    return res.data;
  },

  async getApplicationStatusReport(payload: {
    formType: string;
    status: number;
    stateDistrict: number;
    invtDeptPending: number;
    fyear?: string;
    district: number[];
    department: number[];
    from_date: string;
    to_date: string;
    report_type: number;
  }): Promise<ApiResponse<Array<Record<string, unknown>>>> {
    const res = await apiClient.post<ApiResponse<Array<Record<string, unknown>>>>(
      `${BASE}/application-status-report`,
      payload
    );
    return res.data;
  },

  async getMisDashboard(payload: {
    stepperId?: number;
    fDate?: string;
    tDate?: string;
    districtId?: number;
    departmentId?: number[];
    disttStateId?: number;
    sortBy?: number;
    sectorId?: number;
    formId?: number;
  }): Promise<ApiResponse<Record<string, unknown> | Array<Record<string, unknown>>>> {
    const res = await apiClient.post<
      ApiResponse<Record<string, unknown> | Array<Record<string, unknown>>>
    >(`${BASE}/portal/mis-dashboard`, payload);
    return res.data;
  },

  async getRbsmDashboard(payload: {
    _type?: number;
    _fromDate?: string | null;
    _toDate?: string | null;
  }): Promise<
    ApiResponse<{
      summary: { buyers: number; exhibitors: number; awards: number; visitors: number };
      records: Array<Record<string, unknown>>;
    }>
  > {
    const res = await apiClient.post<
      ApiResponse<{
        summary: { buyers: number; exhibitors: number; awards: number; visitors: number };
        records: Array<Record<string, unknown>>;
      }>
    >(`${BASE}/portal/rbsm-dashboard`, payload);
    return res.data;
  },

  async listExtendedMaster(
    type:
      | 'banks'
      | 'sectors'
      | 'holidays'
      | 'boilertypes'
      | 'boilererectors'
      | 'subdistricts'
      | 'subtehsils',
    params: { page?: number; limit?: number; search?: string } = {}
  ): Promise<ApiResponse<Array<Record<string, unknown>>>> {
    const res = await apiClient.get<ApiResponse<Array<Record<string, unknown>>>>(
      `${BASE}/portal/masters/${type}`,
      { params }
    );
    return res.data;
  },

  async createExtendedMaster(
    type: 'banks' | 'sectors' | 'holidays' | 'boilertypes' | 'boilererectors',
    payload: { name: string; date?: string }
  ): Promise<ApiResponse<Record<string, unknown>>> {
    const res = await apiClient.post<ApiResponse<Record<string, unknown>>>(
      `${BASE}/portal/masters/${type}`,
      payload
    );
    return res.data;
  },

  async listPortalContent(
    type: 'news' | 'notifications',
    params: { page?: number; limit?: number } = {}
  ): Promise<ApiResponse<Array<Record<string, unknown>>>> {
    const res = await apiClient.get<ApiResponse<Array<Record<string, unknown>>>>(
      `${BASE}/portal/content/${type}`,
      { params }
    );
    return res.data;
  },

  async createPortalContent(
    type: 'news' | 'notifications',
    payload: { title: string; description?: string }
  ): Promise<ApiResponse<Record<string, unknown>>> {
    const res = await apiClient.post<ApiResponse<Record<string, unknown>>>(
      `${BASE}/portal/content/${type}`,
      payload
    );
    return res.data;
  },

  async listTimelines(
    params: { page?: number; limit?: number } = {}
  ): Promise<ApiResponse<Array<Record<string, unknown>>>> {
    const res = await apiClient.get<ApiResponse<Array<Record<string, unknown>>>>(
      `${BASE}/portal/timelines`,
      { params }
    );
    return res.data;
  },

  async listMeetings(
    params: { page?: number; limit?: number } = {}
  ): Promise<ApiResponse<Array<Record<string, unknown>>>> {
    const res = await apiClient.get<ApiResponse<Array<Record<string, unknown>>>>(
      `${BASE}/portal/meetings`,
      { params }
    );
    return res.data;
  },

  async getRatingsSummary(payload: {
    departmentId?: number;
    formId?: number;
    fromDate?: string;
    toDate?: string;
    negativeno?: number;
  }): Promise<ApiResponse<Array<Record<string, unknown>>>> {
    const res = await apiClient.post<ApiResponse<Array<Record<string, unknown>>>>(
      `${BASE}/portal/ratings-summary`,
      payload
    );
    return res.data;
  },

  async getRatingsDetails(payload: {
    departmentId?: number;
    formId?: number;
    fromDate?: string;
    toDate?: string;
  }): Promise<ApiResponse<Array<Record<string, unknown>>>> {
    const res = await apiClient.post<ApiResponse<Array<Record<string, unknown>>>>(
      `${BASE}/portal/ratings-details`,
      payload
    );
    return res.data;
  },
};
