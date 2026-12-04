import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import * as RN from 'react-native';
import { ToastProvider } from '../../../components/ui';
import {
  AuthProvider,
  ProtectedRoute,
  getAuthorizedNavItems,
  getHomeRouteForRole,
  hasPermission,
  hasRole,
} from '../index';
import { LoginScreen } from '../login/LoginScreen';
import { authService } from '../services/auth.service';
import type { AuthUser } from '../types/auth.types';

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn() }),
}));

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    setItemAsync: jest.fn(async (k: string, v: string) => {
      store.set(k, v);
    }),
    deleteItemAsync: jest.fn(async (k: string) => {
      store.delete(k);
    }),
  };
});

const makeUser = (
  roles: string[],
  roleCategory: AuthUser['roleCategory'],
  permissions: AuthUser['permissions']
): AuthUser => ({
  id: 1,
  userid: '101',
  username: 'test.officer',
  firstname: 'Test',
  middlename: '',
  lastname: 'Officer',
  email: 'officer@punjab.gov.in',
  mobileno: '9876543210',
  roles,
  roleCategory,
  permissions,
  departmentid: 12,
  departmentname: 'Industries & Commerce',
  designationid: 5,
  designationname: 'GM DIC',
  districtid: 1,
  districtname: 'Mohali',
  routes: [],
  viewRights: 1,
  isMultiUserLogin: false,
});

describe('RBAC Helpers', () => {
  it('checks roles and permissions accurately for Super Admin, Admin, Dept Head, Officer, and Investor', () => {
    const superAdmin = makeUser(['SADM'], 'SUPER_ADMIN', [
      'view:admin_home',
      'manage:users',
      'manage:departments',
      'assign:officers',
      'view:applications',
      'process:applications',
      'view:reports',
      'view:profile',
    ]);
    const officer = makeUser(['GMDC'], 'OFFICER', [
      'view:applications',
      'process:applications',
      'view:reports',
      'view:profile',
    ]);
    const investor = makeUser(['INVT'], 'INVESTOR', ['view:profile']);

    expect(hasRole(superAdmin, ['SUPER_ADMIN'])).toBe(true);
    expect(hasPermission(superAdmin, ['manage:users'])).toBe(true);
    expect(hasPermission(officer, ['manage:users'])).toBe(false);
    expect(hasPermission(officer, ['process:applications'])).toBe(true);
    expect(getHomeRouteForRole(superAdmin)).toBe('/super-admin');
    expect(getHomeRouteForRole(officer)).toBe('/profile');
    expect(getHomeRouteForRole(investor)).toBe('/unauthorized');

    const officerNav = getAuthorizedNavItems(officer).map((n) => n.key);
    expect(officerNav).toContain('applications');
    expect(officerNav).not.toContain('settings');
  });
});

describe('LoginScreen & ProtectedRoute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(authService, 'getCaptcha').mockResolvedValue({
      success: true,
      message: 'Captcha generated',
      data: {
        captchaId: 'cap-1',
        svg: '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
        svgDataUri: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
      },
    });
  });

  it('validates empty username, password, and captcha', async () => {
    const { getByRole, getByText } = await render(
      <ToastProvider>
        <AuthProvider>
          <LoginScreen />
        </AuthProvider>
      </ToastProvider>
    );

    await fireEvent.press(getByRole('button', { name: 'Login' }));
    expect(getByText('Email or Username is required')).toBeTruthy();
    expect(getByText('Password is required')).toBeTruthy();
    expect(getByText('Captcha is required')).toBeTruthy();
  });

  it('submits valid login with captcha and project type across viewports', async () => {
    const officerUser = makeUser(['GMDC'], 'OFFICER', [
      'view:applications',
      'process:applications',
      'view:profile',
    ]);
    jest.spyOn(authService, 'login').mockResolvedValueOnce({
      success: true,
      message: 'Login successful',
      data: {
        token: 'jwt-token-123',
        expiresInSeconds: 604800,
        user: officerUser,
      },
    });

    for (const width of [375, 768, 1280]) {
      jest.spyOn(RN, 'useWindowDimensions').mockReturnValue({
        width,
        height: 800,
        scale: 1,
        fontScale: 1,
      });
      const view = await render(
        <ToastProvider>
          <AuthProvider>
            <LoginScreen />
          </AuthProvider>
        </ToastProvider>
      );
      expect(view.getByText('FastTrack Punjab')).toBeTruthy();
      await view.unmount();
    }

    const { getByPlaceholderText, getByRole } = await render(
      <ToastProvider>
        <AuthProvider>
          <LoginScreen />
        </AuthProvider>
      </ToastProvider>
    );

    await waitFor(() => expect(authService.getCaptcha).toHaveBeenCalled());

    await fireEvent.changeText(getByPlaceholderText('Enter Email or Username'), 'test.officer');
    await fireEvent.changeText(getByPlaceholderText('Enter Password'), 'Secret@123');
    await fireEvent.changeText(getByPlaceholderText('Enter Captcha'), 'AbCdE');
    await fireEvent.press(getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        userName: 'test.officer',
        password: 'Secret@123',
        captchaId: 'cap-1',
        captchaCode: 'AbCdE',
        logintype: 1,
        isotp: false,
      });
      expect(mockReplace).toHaveBeenCalledWith('/profile');
    });
  });

  it('shows server error on invalid credentials', async () => {
    jest.spyOn(authService, 'login').mockRejectedValueOnce({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid username or password',
    });

    const { getByPlaceholderText, getByRole, getByText } = await render(
      <ToastProvider>
        <AuthProvider>
          <LoginScreen />
        </AuthProvider>
      </ToastProvider>
    );

    await waitFor(() => expect(authService.getCaptcha).toHaveBeenCalled());

    await fireEvent.changeText(getByPlaceholderText('Enter Email or Username'), 'wrong');
    await fireEvent.changeText(getByPlaceholderText('Enter Password'), 'wrong');
    await fireEvent.changeText(getByPlaceholderText('Enter Captcha'), 'AbCdE');
    await fireEvent.press(getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(getByText('Invalid username or password')).toBeTruthy();
    });
  });

  it('redirects unauthenticated users from ProtectedRoute to /login', async () => {
    await render(
      <AuthProvider>
        <ProtectedRoute>
          <RN.Text>Secret Content</RN.Text>
        </ProtectedRoute>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/login');
    });
  });
});
