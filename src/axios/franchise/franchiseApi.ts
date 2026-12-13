import axios from "axios";
import ApiHelper from "../../ApiHelper";

export function GetFranchiseOverview() {
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/franchise/overview`);
}

export function RequestBranchCreation(data: {
  branchName?: string;
  instituteName?: string;
  branchCode?: string;
  franchiseCode?: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  academicSession?: string;
  instituteType?: "FRANCHISE" | "BRANCH";
  franchiseRelationshipType?: string;
  franchiseAgreementRef?: string;
  adminName: string;
  adminEmail: string;
  adminPhone?: string;
  adminPassword: string;
}) {
  return ApiHelper.post<any>(
    `${process.env.URL}/api/v1/franchise/branches`,
    data,
  );
}

export function GenerateBranchCertificate(data: {
  studentId: string;
  certificateTitle: string;
  session: string;
  issueDate?: string;
  remarks?: string;
  saveAsDraft?: boolean;
}) {
  return ApiHelper.post<any>(
    `${process.env.URL}/api/v1/franchise/documents/certificate`,
    data,
  );
}

export function SubmitMarksheetForVerification(marksheetId: string) {
  return ApiHelper.post<any>(
    `${process.env.URL}/api/v1/franchise/documents/marksheet/${marksheetId}/submit`,
    {},
  );
}

export function ListMyBranchDocuments() {
  return ApiHelper.get<any>(`${process.env.URL}/api/v1/franchise/documents`);
}

export async function VerifyPublicDocument(verificationId: string) {
  const res = await axios.get(
    `${process.env.URL}/api/v1/verify/${encodeURIComponent(verificationId)}`,
  );
  return res.data;
}
