import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Loader } from '../../../components/ui';
import { hasPermission, hasRole } from '../permissions/rbac';
import { useAuth } from '../session/AuthProvider';
import type { Permission, RoleCategory } from '../types/auth.types';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Array<RoleCategory | string>;
  requiredPermissions?: Permission[];
}

export function ProtectedRoute({
  children,
  allowedRoles = [],
  requiredPermissions = [],
}: ProtectedRouteProps) {
  const router = useRouter();
  const { user, isAuthenticated, isBootstrapping } = useAuth();

  const roleOk = hasRole(user, allowedRoles);
  const permOk = hasPermission(user, requiredPermissions);

  useEffect(() => {
    if (isBootstrapping) return;
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    if (!roleOk || !permOk) {
      router.replace('/unauthorized');
    }
  }, [isBootstrapping, isAuthenticated, roleOk, permOk, router]);

  if (isBootstrapping) {
    return <Loader label="Verifying session..." />;
  }

  if (!isAuthenticated || !roleOk || !permOk) {
    return null;
  }

  return <>{children}</>;
}
