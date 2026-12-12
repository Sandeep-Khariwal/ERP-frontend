// import ApiHelper from "@/ApiHelper";

// export function UpdateTeacher(
//   teacherId: string,
//   data: {
//     name: string;
//     phoneNumber: string;
//     subjects: string[];
//   }
// ) {
//   return new Promise((resolve, reject) => {
//     ApiHelper.put(`${process.env.URL}/api/v1/teacher/update/${teacherId}`, data)
//       .then((response) => resolve(response))
//       .catch((error: any) => reject(error));
//   });
// }
// export function RemoveTeacherFromBatch(
//   teacherId: string,
//   batchId: string,
// ) {
//   return new Promise((resolve, reject) => {
//     ApiHelper.put(`${process.env.URL}/api/v1/teacher/removeTeacherfromBatch/${teacherId}`, {batchId:batchId})
//       .then((response) => resolve(response))
//       .catch((error: any) => reject(error));
//   });
// }
// export function DeleteTeacher(
//   teacherId: string,
// ) {
//   return new Promise((resolve, reject) => {
//     ApiHelper.delete(`${process.env.URL}/api/v1/teacher/delete/${teacherId}`)
//       .then((response) => resolve(response))
//       .catch((error: any) => reject(error));
//   });
// }



import ApiHelper from "@/ApiHelper";
import { clearInFlightRequest } from "../requestDedupe";

export function UpdateTeacher(
  teacherId: string,
  data: {
    name: string;
    phoneNumber: string | string[];
    subjects: string[];
    batchId?: string;
    email?: string;
    newPassword?: string;
  }
) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(`${process.env.URL}/api/v1/teacher/update/${teacherId}`, data)
      .then((response) => {
        clearInFlightRequest(`teacher-by-id:${teacherId}`);
        if (data.batchId) {
          clearInFlightRequest(`batch-subjects:${data.batchId}`);
          clearInFlightRequest(`batch-teachers:${data.batchId}`);
        }
        resolve(response);
      })
      .catch((error: any) => reject(error));
  });
}

export function RemoveTeacherFromBatch(teacherId: string, batchId: string) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/teacher/removeTeacherfromBatch/${teacherId}`,
      { batchId: batchId }
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}

// ✅ NEW — Add teacher to a batch
export function AddTeacherToBatch(teacherId: string, batchId: string) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/teacher/addTeacherToBatch/${teacherId}`,
      { batchId: batchId }
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}

export function DeleteTeacher(teacherId: string) {
  return new Promise((resolve, reject) => {
    ApiHelper.delete(
      `${process.env.URL}/api/v1/teacher/delete/${teacherId}`
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}