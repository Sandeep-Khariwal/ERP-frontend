import ApiHelper from "../../ApiHelper";

export function GetPrincipalOverview() {
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/principal/overview`);
}

export function GetPrincipalStudents(params?: {
  batchId?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.batchId) qs.set("batchId", params.batchId);
  if (params?.search) qs.set("search", params.search);
  const query = qs.toString() ? `?${qs.toString()}` : "";
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/principal/students${query}`);
}

export function GetPrincipalTeachers() {
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/principal/teachers`);
}

export function GetPrincipalAttendance(params?: {
  batchId?: string;
  date?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.batchId) qs.set("batchId", params.batchId);
  if (params?.date) qs.set("date", params.date);
  const query = qs.toString() ? `?${qs.toString()}` : "";
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/principal/attendance${query}`);
}

export function UpdatePrincipalAttendance(
  batchId: string,
  data: {
    attendanceId?: string;
    studentId?: string;
    status: string;
    date?: string;
  },
) {
  return ApiHelper.put<any>(
    `${process.env.URL}/api/v1/principal/attendance/${batchId}`,
    data,
  );
}

export function GetPrincipalExams() {
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/principal/exams`);
}

export function GetPrincipalResults(batchId?: string) {
  const query = batchId ? `?batchId=${encodeURIComponent(batchId)}` : "";
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/principal/results${query}`);
}

export function ApprovePrincipalResult(marksheetId: string) {
  return ApiHelper.put<any>(
    `${process.env.URL}/api/v1/principal/results/${marksheetId}/approve`,
    {},
  );
}

export function GetPrincipalDiaries(batchId?: string) {
  const query = batchId ? `?batchId=${encodeURIComponent(batchId)}` : "";
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/principal/diaries${query}`);
}

export function GetPrincipalAcademicReports() {
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/principal/reports`);
}
