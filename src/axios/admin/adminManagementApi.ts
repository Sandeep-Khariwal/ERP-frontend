import ApiHelper from "../../ApiHelper";

export function GetMyAdminProfile() {
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/admin/management/me`);
}

export function UpdateMyAdminProfile(data: {
  name?: string;
  email?: string;
  phone?: string;
  newPassword?: string;
}) {
  return ApiHelper.put<any>(`${process.env.URL}/api/v1/admin/management/me`, data);
}

export function ListInstituteAdmins() {
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/admin/management/accounts`);
}

export function CreateInstituteAdminAccount(data: {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  permissions?: string[];
}) {
  return ApiHelper.post<any>(
    `${process.env.URL}/api/v1/admin/management/accounts`,
    data,
  );
}

export function UpdateInstituteAdminAccount(
  targetId: string,
  data: {
    name?: string;
    email?: string;
    phone?: string;
    newPassword?: string;
    role?: string;
    permissions?: string[];
    active?: boolean;
  },
) {
  return ApiHelper.put<any>(
    `${process.env.URL}/api/v1/admin/management/accounts/${targetId}`,
    data,
  );
}

export function UpdateInstituteAdminStatus(targetId: string, active: boolean) {
  return ApiHelper.put<any>(
    `${process.env.URL}/api/v1/admin/management/accounts/${targetId}/status`,
    { active },
  );
}

export function DeleteInstituteAdminAccount(targetId: string) {
  return ApiHelper.delete<any>(
    `${process.env.URL}/api/v1/admin/management/accounts/${targetId}`,
  );
}
