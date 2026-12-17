import ApiHelper from "../../ApiHelper";
import { dedupeInFlightRequest } from "../requestDedupe";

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