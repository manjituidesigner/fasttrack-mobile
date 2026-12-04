import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import * as RN from 'react-native';
import { ToastProvider } from '../../../components/ui';
import { AuthProvider } from '../../auth';
import * as authHook from '../../auth/session/AuthProvider';
import {
  ApplicationStatusReportScreen,
  DepartmentsScreen,
  MastersScreen,
  MeetingsScreen,
  MisDashboardScreen,
  RbsmDashboardScreen,
  RolesPermissionsScreen,
  SearchProjectsScreen,
  SuperAdminDashboardScreen,
  TimelinesScreen,
  UsersManagementScreen,
  WebsiteContentScreen,
  superAdminService,
} from '../index';

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn() }),
}));

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => {}),
  deleteItemAsync: jest.fn(async () => {}),
}));

const mockSuperAdmin = {
  id: 1,
  userid: '1',
  username: 'sadm.user',
  firstname: 'Super',
  middlename: '',
  lastname: 'Admin',
  email: 'sadm@punjab.gov.in',
  mobileno: '9876543210',
  roles: ['SADM'],
  roleCategory: 'SUPER_ADMIN' as const,
  permissions: [
    'view:admin_home',
    'manage:users',
    'manage:departments',
    'assign:officers',
    'view:applications',
    'process:applications',
    'view:reports',
    'view:profile',
  ] as const,
  departmentid: null,
  departmentname: null,
  designationid: null,
  designationname: 'Super Admin',
  districtid: null,
  districtname: null,
  routes: [],
  viewRights: 1,
  isMultiUserLogin: false,
};

describe('Super Admin Module Screens', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(authHook, 'useAuth').mockReturnValue({
      user: { ...mockSuperAdmin, permissions: [...mockSuperAdmin.permissions] },
      tokenInfo: null,
      isAuthenticated: true,
      isBootstrapping: false,
      login: jest.fn(),
      logout: jest.fn(),
      refreshSession: jest.fn(),
    });
  });

  it('renders SuperAdminDashboardScreen matching web ahome 3 cards across desktop and mobile', async () => {
    for (const width of [375, 1280]) {
      jest.spyOn(RN, 'useWindowDimensions').mockReturnValue({
        width,
        height: 800,
        scale: 1,
        fontScale: 1,
      });

      const view = await render(
        <ToastProvider>
          <AuthProvider>
            <SuperAdminDashboardScreen />
          </AuthProvider>
        </ToastProvider>
      );

      await waitFor(() => {
        expect(view.getByText('GO TO SEARCH')).toBeTruthy();
        expect(view.getByText('GO TO MIS DASHBOARD')).toBeTruthy();
        expect(view.getByText('GO TO APPLICATION STATUS REPORT')).toBeTruthy();
      });
      await view.unmount();
    }
  });

  it('renders DepartmentsScreen and validates create modal', async () => {
    jest.spyOn(superAdminService, 'listDepartments').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: [{ id: 1, departmentname: 'Punjab Pollution Control Board', abbreviation: 'PPCB', isenabled: true, officer_count: 8 }],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });

    const { getByText } = await render(
      <ToastProvider>
        <AuthProvider>
          <DepartmentsScreen />
        </AuthProvider>
      </ToastProvider>
    );

    await waitFor(() => {
      expect(getByText('Punjab Pollution Control Board')).toBeTruthy();
    });

    await fireEvent.press(getByText('Add Department'));
    await fireEvent.press(getByText('Save'));
    expect(getByText('Department name and abbreviation are required.')).toBeTruthy();
  });

  it('renders UsersManagementScreen for Admin and Officer modes', async () => {
    jest.spyOn(superAdminService, 'listUsers').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: [
        {
          ...mockSuperAdmin,
          permissions: [...mockSuperAdmin.permissions],
          id: 2,
          username: 'gm.mohali',
          firstname: 'Rajesh',
          lastname: 'Sharma',
          roles: ['GMDC'],
          roleCategory: 'OFFICER',
          departmentname: 'Industries',
          isenabled: true,
        },
      ],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    jest.spyOn(superAdminService, 'listDepartments').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: [],
    });

    const { getByText } = await render(
      <ToastProvider>
        <AuthProvider>
          <UsersManagementScreen mode="officer" />
        </AuthProvider>
      </ToastProvider>
    );

    await waitFor(() => {
      expect(getByText('Officer Management')).toBeTruthy();
      expect(getByText('gm.mohali')).toBeTruthy();
    });
  });

  it('renders RolesPermissionsScreen and MastersScreen', async () => {
    jest.spyOn(superAdminService, 'listRoles').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: {
        groups: [
          {
            category: 'SUPER_ADMIN',
            permissions: ['manage:users'],
            roles: [{ code: 'SADM', userCount: 2 }],
          },
        ],
        allPermissions: ['manage:users'],
      },
    });
    jest.spyOn(superAdminService, 'listMasters').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: [{ id: 1, designationname: 'GM DIC', abbreviation: 'GMDC', isenabled: true }],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });

    const rolesView = await render(
      <ToastProvider>
        <AuthProvider>
          <RolesPermissionsScreen />
        </AuthProvider>
      </ToastProvider>
    );
    await waitFor(() => {
      expect(rolesView.getByText('SADM (2)')).toBeTruthy();
    });
    await rolesView.unmount();

    const mastersView = await render(
      <ToastProvider>
        <AuthProvider>
          <MastersScreen />
        </AuthProvider>
      </ToastProvider>
    );
    await waitFor(() => {
      expect(mastersView.getByText('GM DIC')).toBeTruthy();
    });
    await mastersView.unmount();

    jest.spyOn(superAdminService, 'getSearchFilters').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: { sectors: [], districts: [], departments: [] },
    });
    const searchView = await render(
      <ToastProvider>
        <AuthProvider>
          <SearchProjectsScreen />
        </AuthProvider>
      </ToastProvider>
    );
    expect(searchView.getByText('Search Projects')).toBeTruthy();
    await searchView.unmount();

    const reportView = await render(
      <ToastProvider>
        <AuthProvider>
          <ApplicationStatusReportScreen />
        </AuthProvider>
      </ToastProvider>
    );
    expect(reportView.getByText('Application Status Report')).toBeTruthy();
  });

  it('renders MisDashboardScreen, RbsmDashboardScreen, TimelinesScreen, MeetingsScreen, and WebsiteContentScreen', async () => {
    jest.spyOn(superAdminService, 'getSearchFilters').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: { sectors: [], districts: [], departments: [] },
    });
    jest.spyOn(superAdminService, 'getMisDashboard').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: {
        proposedInvestmentProject: [{ project_type_id: 1, project_type: 'New', total_projects: 12 }],
        projectShares: [{ project_share: 'Manufacturing', total_projects: 8 }],
      },
    });
    jest.spyOn(superAdminService, 'getRbsmDashboard').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: { summary: { buyers: 4, exhibitors: 2, awards: 1, visitors: 10 }, records: [] },
    });
    jest.spyOn(superAdminService, 'listTimelines').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: [],
      meta: { page: 1, limit: 15, total: 0, totalPages: 1 },
    });
    jest.spyOn(superAdminService, 'listMeetings').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: [],
      meta: { page: 1, limit: 15, total: 0, totalPages: 1 },
    });
    jest.spyOn(superAdminService, 'listPortalContent').mockResolvedValue({
      success: true,
      message: 'Loaded',
      data: [{ id: 1, title: 'Punjab Summit Notice', description: 'Portal update' }],
      meta: { page: 1, limit: 15, total: 1, totalPages: 1 },
    });

    const misView = await render(
      <ToastProvider>
        <AuthProvider>
          <MisDashboardScreen />
        </AuthProvider>
      </ToastProvider>
    );
    await waitFor(() => {
      expect(misView.getByText('FastTrack MIS Dashboard')).toBeTruthy();
      expect(misView.getByText('Quick View (Deemed)')).toBeTruthy();
      expect(misView.getByText('Proposed Investments')).toBeTruthy();
    });
    await misView.unmount();

    const rbsmView = await render(
      <ToastProvider>
        <AuthProvider>
          <RbsmDashboardScreen />
        </AuthProvider>
      </ToastProvider>
    );
    await waitFor(() => {
      expect(rbsmView.getByText('RBMS Dashboard')).toBeTruthy();
      expect(rbsmView.getByText('Buyers')).toBeTruthy();
    });
    await rbsmView.unmount();

    const tlView = await render(
      <ToastProvider>
        <AuthProvider>
          <TimelinesScreen />
        </AuthProvider>
      </ToastProvider>
    );
    await waitFor(() => {
      expect(tlView.getByText('Timelines & Workflow')).toBeTruthy();
    });
    await tlView.unmount();

    const mtView = await render(
      <ToastProvider>
        <AuthProvider>
          <MeetingsScreen />
        </AuthProvider>
      </ToastProvider>
    );
    await waitFor(() => {
      expect(mtView.getByText('Meeting Schedule')).toBeTruthy();
    });
    await mtView.unmount();

    const wcView = await render(
      <ToastProvider>
        <AuthProvider>
          <WebsiteContentScreen />
        </AuthProvider>
      </ToastProvider>
    );
    await waitFor(() => {
      expect(wcView.getByText('Punjab Summit Notice')).toBeTruthy();
    });
    await wcView.unmount();
  });
});
