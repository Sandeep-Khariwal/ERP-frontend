import ApiHelper from "../../ApiHelper";

export function UpdateStudent(
  studentId: string,
  data: {
    batchId: string;
    dateOfJoining: Date;
    optionalSubjects: string[];
    van: string;
  },
) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/institute/updateStudent/${studentId}`,
      data,
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}

export function UpdateStudentBasicInfo(studentId: string, data: any) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/institute/updateStudentBasicInfo/${studentId}`,
      data,
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}
export function UpdateGpsInfo(
  instituteId: string,
  data: { gpsUrl: string; gpsToken: string },
) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/institute/updateGpsInfo/${instituteId}`,
      data,
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}

export function DeleteSubject(subjectId: string) {
  return new Promise((resolve, reject) => {
    ApiHelper.delete(`${process.env.URL}/api/v1/subject/delete/${subjectId}`)
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}

export function updateschooldetails(
  instituteId: string,
  data: {
    name: string;
    email: string;
    institutePhoneNumber: string;
    address: string;
       gst?: {
      number?: string;
      sgst?: number;
      cgst?: number;
    };
  },
) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/institute/updateInstitute/${instituteId}`,
      data,
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}

export function updateschoolGST(
  instituteId: string,
  data: { cgst: number; sgst: number },
) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/institute/updateGst/${instituteId}`,
      {gst:data},
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}


export function updateDiary(
  Id: string,
  data: {
    subject: string, 
    title: string,
     description: string, 
     date: string,
      time: string
  },
) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/diary/${Id}`,
      data,
    )
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}

export function DeleteDiary(Id: string) {
  return new Promise((resolve, reject) => {
    ApiHelper.delete(`${process.env.URL}/api/v1/diary/${Id}`)
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}

export function DeleteMarksheet(id: string) {
  return new Promise((resolve, reject) => {
    ApiHelper.delete(`${process.env.URL}/api/v1/marksheet/delete/${id}`)
      .then((response) => resolve(response))
      .catch((error: any) => reject(error));
  });
}


export function UploadNotes(data: FormData) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/batch/uploadNotes`,
      data
    )
      .then((response) => {
        console.log("UPLOAD SUCCESS :", response);
        resolve(response);
      })
      .catch((error: any) => {
        console.log("UPLOAD ERROR :", error?.response);
        reject(error);
      });
  });
}


export function UploadThumbnail(data: FormData) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/batch/thumbnail`,
      data
    )
      .then((response) => {
        console.log("THUMBNAIL UPLOAD SUCCESS :", response);
        resolve(response);
      })
      .catch((error: any) => {
        console.log("THUMBNAIL UPLOAD ERROR :", error?.response);
        reject(error);
      });
  });
}

export function UploadMultiplePhotosApi(data: FormData) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/batch/photos`,
      data
    )
      .then((response) => {
        resolve(response);
      })
      .catch((error: any) => {
        console.log("PHOTOS UPLOAD ERROR :", error?.response);
        reject(error);
      });
  });
}

export function UpdateGalleryApi(batchId: string, galleryId: string, data: any) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/batch/gallery/${batchId}/${galleryId}`,
      data
    )
      .then((response) => {
        resolve(response);
      })
      .catch((error: any) => {
        console.log("UPDATE GALLERY ERROR :", error?.response);
        reject(error);
      });
  });
}


export function UploadExamination(data: FormData) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/batch/uploadExamination`,
      data
    )
      .then((response) => {
        console.log("EXAMINATION UPLOAD SUCCESS :", response);
        resolve(response);
      })
      .catch((error: any) => {
        console.log("EXAMINATION UPLOAD ERROR :", error?.response);
        reject(error);
      });
  });
}


export function UploadTimeTable(data: FormData) {
  return new Promise((resolve, reject) => {
    ApiHelper.put(
      `${process.env.URL}/api/v1/batch/uploadTimeTable`,
      data
    )
      .then((response) => {
        console.log("TIMETABLE UPLOAD SUCCESS :", response);
        resolve(response);
      })
      .catch((error: any) => {
        console.log("TIMETABLE UPLOAD ERROR :", error?.response);
        reject(error);
      });
  });
}