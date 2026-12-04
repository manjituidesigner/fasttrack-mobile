export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
  timestamp?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Array<{ field?: string; message: string }>;
}

export interface SelectOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
}

export type StatusVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral';

export interface NavItem {
  key: string;
  label: string;
  href: string;
  iconName: 'LayoutDashboard' | 'FileText' | 'CheckSquare' | 'Users' | 'Settings' | 'Bell';
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}
