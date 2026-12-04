import React from 'react';
import { ProtectedRoute } from '@/src/features/auth';
import { ProfileScreen } from '@/src/features/auth/profile/ProfileScreen';

export default function ProfileRoute() {
  return (
    <ProtectedRoute requiredPermissions={['view:profile']}>
      <ProfileScreen />
    </ProtectedRoute>
  );
}
