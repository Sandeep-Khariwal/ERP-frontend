import ApiHelper from "../../ApiHelper";
import { dedupeInFlightRequest } from "../requestDedupe";

export interface BatchSubjectRecord {
  _id: string;
  name: string;
  type: string;
  instituteSubjectId?: string;
  isOptional: boolean;
}

export function combineBatchSubjects(res: any): BatchSubjectRecord[] {
  const payload = res?.subjects ?? res ?? {};
  const compulsoryRaw = Array.isArray(payload?.subjects)
    ? payload.subjects
    : Array.isArray(payload)
      ? payload
      : [];
  const optionalRaw = Array.isArray(payload?.optionalSubjects)
    ? payload.optionalSubjects
    : [];

  const seen = new Set<string>();
  const combined: BatchSubjectRecord[] = [];

  const append = (list: any[], defaultIsOptional: boolean) => {
    list.forEach((subject: any) => {
      if (!subject || typeof subject !== "object") return;
      const id = String(subject._id ?? "").trim();
      const name = String(subject.name ?? "").trim();
      if (!id && !name) return;

      const dedupeKey = id ? `id:${id}` : `name:${name.toLowerCase()}`;
      if (seen.has(dedupeKey)) return;
      seen.add(dedupeKey);

      combined.push({
        _id: id,
        name: subject.name ?? name,
        type: subject.type ?? "",
        ...(subject.instituteSubjectId
          ? { instituteSubjectId: subject.instituteSubjectId }
          : {}),
        isOptional:
          typeof subject.isOptional === "boolean"
            ? subject.isOptional
            : defaultIsOptional,
      });
    });
  };

  append(compulsoryRaw, false);
  append(optionalRaw, true);

  return combined;
}

export function GetBatchOverview(id:string) {
  // React StrictMode double-invokes mount effects in dev, and this fires
  // from OverView.tsx on every batch-card click (a fresh mount). Same
  // dedupe pattern as GetAllSubjectsFromBatch below.
  return dedupeInFlightRequest(`batch-overview:${id}`, () => {
    return new Promise((resolve, reject) => {
      ApiHelper.get(`${process.env.URL}/api/v1/batch/getBatchOverview/${id}`)
        .then((response) => resolve(response))
        .catch((error: any) => reject(error));
    });
  });
}
export function GetAllSubjectsFromBatch(id:string) {
  // Called independently from 7+ places for the same batch — dedupe
  // truly-simultaneous calls without caching stale data.
  return dedupeInFlightRequest(`batch-subjects:${id}`, () => {
    console.log("yes pai start working....");
    
    return new Promise((resolve, reject) => {
      ApiHelper.get(`${process.env.URL}/api/v1/batch/getAllSubjectsFromBatch/${id}`)
        .then((response) => resolve(response))
        .catch((error: any) => reject(error));
    });
  });
}

export function GetTopClassPerformedStudents(id:string) {
  return new Promise((resolve, reject) => {
    ApiHelper.get(`${process.env.URL}/api/v1/batch/getTopThreeStudentsFromBatch/${id}`)
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}
export function GetUpCommingExams(id:string) {
  return new Promise((resolve, reject) => {
    ApiHelper.get(`${process.env.URL}/api/v1/batch/getAdmitCards/${id}`)
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}

// new 
export function GetAllInstituteBatches(instituteId: string) {
  return new Promise((resolve, reject) => {
    ApiHelper.get(
      `${process.env.URL}/api/v1/batch/allByInstitute/${instituteId}`
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}