export type RoleCategory =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'DEPT_HEAD'
  | 'OFFICER'
  | 'INVESTOR'
  | 'UNKNOWN';

export type Permission =
  | 'view:admin_home'
  | 'manage:users'
  | 'manage:departments'
  | 'assign:officers'
  | 'view:applications'
  | 'process:applications'
  | 'view:reports'
  | 'view:profile';

export interface AuthUser {
  id: number;
  userid: string;
  username: string;
  firstname: string;
  middlename: string;
  lastname: string;
  email: string;
  mobileno: string;
  roles: string[];
  roleCategory: RoleCategory;
  permissions: Permission[];
  departmentid: number | null;
  departmentname: string | null;
  designationid: number | null;
  designationname: string | null;
  districtid: number | null;
  districtname: string | null;
  routes: string[];
  viewRights: number | null;
  isMultiUserLogin: boolean;
}

export interface TokenInfo {
  expiresAt: string | null;
  remainingSeconds: number | null;
}

export interface CaptchaData {
  captchaId: string;
  svg: string;
  svgDataUri: string;
}

export interface CheckUserData {
  exists: boolean;
  userId?: number;
  roleabbreviation?: string;
  logintype?: number;
  ispwdlessauth?: boolean;
  hasMobile?: boolean;
  maskedMobile?: string | null;
  showOtpOption: boolean;
  showProjectType: boolean;
}

export interface SendOtpData {
  sent: boolean;
  maskedMobile: string;
  expiresInSeconds: number;
}

export type ProjectType = 1 | 2 | 3;

export interface LoginRequest {
  userName: string;
  password: string;
  captchaId: string;
  captchaCode: string;
  logintype: ProjectType;
  isotp?: boolean;
}

export interface LoginResponseData {
  token: string;
  expiresInSeconds: number;
  user: AuthUser;
}

export interface MeResponseData {
  user: AuthUser;
  tokenInfo: TokenInfo | null;
}
