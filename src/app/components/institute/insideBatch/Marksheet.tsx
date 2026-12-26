"use client";

import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useEffect, useState } from "react";
import { IconArrowLeftFromArc } from "@tabler/icons-react";
import { Menu, ActionIcon } from "@mantine/core";

import { IconDownload, IconTrash, IconDotsVertical, IconClipboardList } from "@tabler/icons-react";
import { Modal } from "@mantine/core";
import { Image, Group } from "@mantine/core";
import SingleStudentModal from "./SingleStudentModal";
import { useMediaQuery } from "@mantine/hooks";
// XLSX (~230 KB) is loaded on demand inside handleFileUpload instead of
// being bundled into every Marksheet tab load — it's only ever needed
// when the user actually picks a file to bulk-import.
import {

  CreateExamMarksheetForExcel,
  GetMarksheetDesign,
} from "@/axios/institute/InstitutePostApi";
import {
  GetAllStudentsFromBatch,
  GetBatAllMarksheet,
  GetMidExamMarksheet,
  GetStudentDetail,
} from "@/axios/institute/InstituteGetApi";
import {
  ErrorNotification,
  getBase64Image,
  SuccessNotification,
} from "@/app/helperFunction/Notification";
import { GetGrade } from "../helperFunctions";
import { useAppSelector } from "@/app/redux/redux.hooks";

import { formatDate } from "../../marketing/utility/utils";
import QRCode from "qrcode";
import { DeleteMarksheet } from "@/axios/institute/InstitutePutApi";
import { getAnnualTermMarksheetHtml, getMidTermMarksheetHtml } from "./MarksheetDesignHelper";
import {
  BatchSubjectRecord,
  combineBatchSubjects,
  GetAllSubjectsFromBatch,
} from "@/axios/batch/BatchGetApi";

const Marksheet = (props: {
  batchId: string;
  subjects: { _id: string; name: string }[];
}) => {
  const institute = useAppSelector(
    (state: any) => state.instituteSlice.instituteDetails,
  );
  console.log("institye :", institute);

  const [savedDesignId, setSavedDesignId] = useState<string | null>(null);
const [designLoading, setDesignLoading] = useState(false);
  const [batchSubjects, setBatchSubjects] = useState<BatchSubjectRecord[]>([]);
  const [selectedExam, setSelectedExam] = useState<string | null>(null);
  const [batchStudents, setBatchStudents] = useState<
    { _id: string; name: string; rollNumber: number | string }[]
  >([]); //state me savee krvana batch student
  const [openUploadModal, setOpenUploadModal] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [openSingleStudentModal, setOpenSingleStudentModal] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const isMobile = useMediaQuery(`(max-width: 968px)`);
  const [resultDate, setResultDate] = useState<Date | null>(null);
  const [session, setSession] = useState<string>("");
  const [filterExam, setFilterExam] = useState<string | null>("Mid TERM Exam"); //table me filter data ke liye
  const [studentsPayload, setStudentsPayload] = useState<any[]>([]);
  const [selectedMarksheetId, setSelectedMarksheetId] = useState<string>("");
  const [allMarksheet, setAllMarksheet] = useState<
    {
      _id: string;
      name: string;
      batch: string;
      session: string;
      presentDays?: number;
totalDays?: number;
      student: {
        enrollmentNo: string;
        name: string;
        rollNumber: string;
        _id: string;
         instituteId?: {
    _id: string;
    name: string;
    midTermMarksheetDesignId: string;
    annualTermMarksheetDesignId: string;
  };
      };
      marks: {
        subjectId?: string;
        subjectName: string;
        subjectType?: string;
        isOptional?: boolean;
        theory_marks: number;
        practical_marks: number;
        obtained_marks: number;
        periodic_test: number;
        note_book: number;
        subject_enrichment: number;
        grade: string;
      }[];
      activity: {
        subjectName: string;
        grade: string;
      }[];
      skills: {
        subjectName: string;
        grade: string;
      }[];
      date: Date;
      totalMarks: number;
      percentage: number;
      overallGrade: string;
      status: string;
      verificationId?: string;
      verificationStatus?: string;
    }[]
  >([]);

  const fetchBatchStudentsAndSubjects = () => {
    if (!props.batchId) return;

    GetAllStudentsFromBatch(props.batchId)
      .then((x: any) => {
        const studentsList = x?.students?.students ?? [];
        const formattedStudents = studentsList.map((st: any) => {
          const rawRoll = st.rollNumber ?? "";
          const trimmedRoll = String(rawRoll).trim();
          const numericRoll = Number(trimmedRoll);
          return {
            _id: st._id,
            name: st.name ?? "",
            rollNumber:
              trimmedRoll !== "" && Number.isFinite(numericRoll)
                ? numericRoll
                : trimmedRoll,
          };
        });
        setBatchStudents(formattedStudents);
      })
      .catch((e: any) => {
        console.log(e);
      });

    GetAllSubjectsFromBatch(props.batchId)
      .then((res: any) => {
        setBatchSubjects(combineBatchSubjects(res));
      })
      .catch((e: any) => {
        console.log(e);
      });
  };

  useEffect(() => {
    if (!props.batchId) return;
    fetchBatchStudentsAndSubjects();
    GetResult();
  }, [props.batchId]);

  useEffect(() => {
    if (openUploadModal && props.batchId) {
      fetchBatchStudentsAndSubjects();
    }
  }, [openUploadModal, props.batchId]);

useEffect(() => {
  const fetchSavedDesign = async () => {
    if (!institute?._id) return;

    try {
      setDesignLoading(true);

      const response: any = await GetMarksheetDesign(institute._id);

      const data = response?.data ?? response;

      setSavedDesignId(data?.selection?.designId ?? null);

      console.log("Saved marksheet design:", data);
      console.log("Design ID:", data?.selection?.designId);
    } catch (error) {
      console.error("Fetch marksheet design error:", error);
      setSavedDesignId(null);
    } finally {
      setDesignLoading(false);
    }
  };

  fetchSavedDesign();
}, [institute?._id]);


  const GetResult = () => {
  GetBatAllMarksheet(props.batchId)
    .then((x: any) => {
      console.log("All marksheets:", x.marksheets);

      const marksheets = x.marksheets ?? [];

      setAllMarksheet(marksheets);
      setFilterExam("Mid TERM");
    })
    .catch((e: any) => {
      console.error("Get marksheets error:", e);
    });
};

  const isCoScholastic = (type?: string) =>
  type?.toLowerCase().replace(/[^a-z]/g, "").startsWith("coschol") ??
  false;

const findBatchSubject = (subjectName: string, subjectId?: string) => {
  if (subjectId) {
    const byId = batchSubjects.find((subject) => subject._id === subjectId);
    if (byId) return byId;
  }
  const normalizedName = subjectName.trim().toLowerCase();
  if (!normalizedName) return undefined;
  return batchSubjects.find(
    (subject) => subject.name.trim().toLowerCase() === normalizedName
  );
};

const getSubjectType = (
  subjectName: string,
  savedType?: string,
  subjectId?: string
) => {
  if (savedType) return savedType;
  return findBatchSubject(subjectName, subjectId)?.type ?? "";
};

const getNormalizedMarks = (marksArray: any[]) => {
  return marksArray.map((item) => {
    const matchedSubject = findBatchSubject(
      item.subjectName ?? "",
      item.subjectId
    );
    const subjectType = getSubjectType(
      item.subjectName ?? "",
      item.subjectType,
      item.subjectId
    );
    const subjectId = item.subjectId ?? matchedSubject?._id ?? "";
    const isOptional =
      typeof item.isOptional === "boolean"
        ? item.isOptional
        : matchedSubject?.isOptional ?? false;

    if (isCoScholastic(subjectType)) {
      return {
        ...item,
        subjectId,
        subjectType,
        isOptional,
        theory_marks: 0,
        practical_marks: 0,
        periodic_test: 0,
        note_book: 0,
        subject_enrichment: 0,
        obtained_marks: 0,
        // Manual grade ko change nahi karna.
        grade: String(item.grade ?? "").trim(),
      };
    }

    const theory = Number(item.theory_marks) || 0;
    const periodicTest = Number(item.periodic_test) || 0;
    const noteBook = Number(item.note_book) || 0;
    const subjectEnrichment = Number(item.subject_enrichment) || 0;

    // Practical marks = components ka total
    const practical =
      periodicTest + noteBook + subjectEnrichment;

    const obtained = theory + practical;

    return {
      ...item,
      subjectId,
      subjectType,
      isOptional,
      theory_marks: theory,
      periodic_test: periodicTest,
      note_book: noteBook,
      subject_enrichment: subjectEnrichment,
      practical_marks: practical,
      obtained_marks: obtained,
      grade: item.grade || GetGrade(obtained),
    };
  });
};


const handleDownloadTemplate = async () => {
  try {
    if (!batchStudents.length) {
      ErrorNotification("No students found in this batch!");
      return;
    }

    if (!batchSubjects.length) {
      ErrorNotification("No subjects found in this batch!");
      return;
    }

    const XLSX = await import("xlsx");

    const scholasticSubjects = batchSubjects.filter(
      (subject) => !isCoScholastic(subject.type)
    );
    const coScholasticSubjects = batchSubjects.filter((subject) =>
      isCoScholastic(subject.type)
    );

    const headers: string[] = [
      "Name",
      "Roll No",
      "Present Days",
      "Total Days",
    ];

    scholasticSubjects.forEach((subject) => {
      const subName = subject.name.trim();
      headers.push(
        `${subName} (THEORY)`,
        `${subName} (PERIODIC TEST)`,
        `${subName} (NOTEBOOK)`,
        `${subName} (SUBJECT ENRICHMENT)`,
        `${subName} (PRACTICAL)`
      );
    });

    coScholasticSubjects.forEach((subject) => {
      const subName = subject.name.trim();
      headers.push(`${subName} (GRADE)`);
    });

    const aoa: any[][] = [headers];

    batchStudents.forEach((student) => {
      const row: any[] = [
        student.name,
        student.rollNumber,
        "",
        "",
      ];

      scholasticSubjects.forEach(() => {
        row.push("", "", "", "", 0);
      });

      coScholasticSubjects.forEach(() => {
        row.push("");
      });

      aoa.push(row);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(aoa);

    // Auto-calculate Practical = Periodic Test + Notebook + Subject Enrichment
    for (let r = 1; r <= batchStudents.length; r++) {
      scholasticSubjects.forEach((_, sIdx) => {
        const baseCol = 4 + sIdx * 5;
        const ptCell = XLSX.utils.encode_cell({ r, c: baseCol + 1 });
        const seCell = XLSX.utils.encode_cell({ r, c: baseCol + 3 });
        const pracCell = XLSX.utils.encode_cell({ r, c: baseCol + 4 });

        worksheet[pracCell] = {
          t: "n",
          f: `SUM(${ptCell}:${seCell})`,
          v: 0,
        };
      });
    }

    worksheet["!cols"] = headers.map((header) => ({
      wch: Math.max(header.length + 4, 16),
    }));

    const instructionsData = [
      ["Field / Column", "Instructions & Allowed Values"],
      ["Name & Roll No", "Pre-filled from your batch. Do not change Roll No or column headers."],
      ["Present Days & Total Days", "Required integers. Total Days must be > 0 and Present Days must be between 0 and Total Days."],
      ["Subject (THEORY)", "Enter theory marks (>= 0)."],
      ["Subject (PERIODIC TEST)", "Enter marks between 0 and 10."],
      ["Subject (NOTEBOOK)", "Enter marks between 0 and 5."],
      ["Subject (SUBJECT ENRICHMENT)", "Enter marks between 0 and 5."],
      ["Subject (PRACTICAL)", "Auto-calculated (= Periodic Test + Notebook + Subject Enrichment). No manual entry needed."],
      ["Co-Scholastic (GRADE)", "Enter grade directly (e.g., A1, A2, B1, B2, C1, C2)."],
      ["Optional Subjects", "All compulsory and optional batch subjects are included. Keep the hidden _SubjectMapping sheet intact for stable subject ID mapping."],
    ];
    const instructionsSheet = XLSX.utils.aoa_to_sheet(instructionsData);
    instructionsSheet["!cols"] = [{ wch: 30 }, { wch: 80 }];

    // Hidden metadata sheet to map Excel columns to stable batch subject IDs
    const mappingRows: any[][] = [
      [
        "Subject ID",
        "Institute Subject ID",
        "Subject Name",
        "Column Prefix",
        "Category",
        "Is Optional",
        "Batch ID",
      ],
      ...batchSubjects.map((subject) => [
        subject._id,
        subject.instituteSubjectId ?? "",
        subject.name,
        subject.name.trim(),
        isCoScholastic(subject.type) ? "co-scholastic" : "scholastic",
        subject.isOptional ? "true" : "false",
        props.batchId,
      ]),
    ];
    const mappingSheet = XLSX.utils.aoa_to_sheet(mappingRows);
    mappingSheet["!cols"] = mappingRows[0].map((header) => ({
      wch: Math.max(String(header).length + 6, 20),
    }));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Marksheet");
    XLSX.utils.book_append_sheet(workbook, instructionsSheet, "Instructions");
    XLSX.utils.book_append_sheet(workbook, mappingSheet, "_SubjectMapping");
    workbook.Workbook = {
      Sheets: [
        { name: "Marksheet", Hidden: 0 },
        { name: "Instructions", Hidden: 0 },
        { name: "_SubjectMapping", Hidden: 1 },
      ],
    };

    XLSX.writeFile(
      workbook,
      `Marksheet_Template_${props.batchId}.xlsx`
    );

    SuccessNotification("Excel Template Downloaded Successfully!");
  } catch (error) {
    console.error("Excel template error:", error);
    ErrorNotification("Unable to download Excel template!");
  }
};





const calculateOverall = (marksArray: any[]) => {
  const normalizedMarks = getNormalizedMarks(marksArray);

  const scholasticMarks = normalizedMarks.filter(
    (item) => !isCoScholastic(item.subjectType)
  );

  const totalMarks = scholasticMarks.reduce(
    (sum, item) => sum + (Number(item.obtained_marks) || 0),
    0
  );

  const percentage =
    scholasticMarks.length > 0
      ? totalMarks / scholasticMarks.length
      : 0;

  const overallGrade = GetGrade(percentage);

  const isFail = scholasticMarks.some(
    (item) => (Number(item.obtained_marks) || 0) < 33
  );

  return {
    totalMarks,
    percentage,
    overallGrade,
    status:
      scholasticMarks.length === 0
        ? "Pass"
        : isFail
          ? "Fail"
          : "Pass",
  };
};
  const handleFileUpload = (selectedFile: File) => {
    const reader = new FileReader();

    reader.onload = async (e: any) => {
      try {
        const data = e.target.result;

        const XLSX = await import("xlsx");
        const workbook = XLSX.read(new Uint8Array(data), { type: "array" });
        const sheet =
          workbook.Sheets["Marksheet"] ||
          workbook.Sheets[workbook.SheetNames[0]];
        const rawRows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        // Read hidden _SubjectMapping sheet when present to map columns by stable subject ID
        const mappingSheet = workbook.Sheets["_SubjectMapping"];
        const mappingByPrefix = new Map<
          string,
          {
            subjectId: string;
            instituteSubjectId: string;
            subjectName: string;
            category: string;
            isOptional: boolean;
            batchId: string;
          }
        >();

        if (mappingSheet) {
          const mappingRows: any[] = XLSX.utils.sheet_to_json(mappingSheet, {
            defval: "",
          });
          for (const row of mappingRows) {
            const mappedBatchId = String(row["Batch ID"] ?? "").trim();
            if (mappedBatchId && mappedBatchId !== props.batchId) {
              setStudentsPayload([]);
              setFile(null);
              ErrorNotification(
                "This Excel template belongs to a different batch. Please download the template for the selected batch."
              );
              return;
            }
            const subjectId = String(row["Subject ID"] ?? "").trim();
            const subjectName = String(row["Subject Name"] ?? "").trim();
            const prefix = String(row["Column Prefix"] ?? subjectName)
              .trim()
              .toLowerCase();
            if (prefix && subjectId) {
              mappingByPrefix.set(prefix, {
                subjectId,
                instituteSubjectId: String(
                  row["Institute Subject ID"] ?? ""
                ).trim(),
                subjectName,
                category: String(row["Category"] ?? "").trim(),
                isOptional:
                  String(row["Is Optional"] ?? "").trim().toLowerCase() ===
                  "true",
                batchId: mappedBatchId,
              });
            }
          }
        }

        // Skip completely empty rows
        const jsonData = rawRows.filter((row) =>
          Object.entries(row).some(
            ([k, v]) => k !== "__rowNum__" && String(v ?? "").trim() !== ""
          )
        );

        if (!jsonData.length) {
          setStudentsPayload([]);
          setFile(null);
          ErrorNotification("Excel file is empty!");
          return;
        }

        const resolveBatchSubject = (columnSubjectName: string) => {
          const normalizedPrefix = columnSubjectName.trim().toLowerCase();
          const mapped = mappingByPrefix.get(normalizedPrefix);
          if (mapped) {
            const byId = batchSubjects.find((s) => s._id === mapped.subjectId);
            if (byId) return byId;
            return null;
          }
          return (
            batchSubjects.find(
              (s) => s.name.trim().toLowerCase() === normalizedPrefix
            ) ?? null
          );
        };

        // Pre-validate subject columns across sheet headers once (unknown / missing checks)
        const sheetHeaders = new Set<string>();
        jsonData.forEach((row) => {
          Object.keys(row).forEach((rawKey) => {
            const key = rawKey.trim();
            if (
              key &&
              key !== "Name" &&
              key !== "Roll No" &&
              key !== "Present Days" &&
              key !== "Total Days" &&
              key !== "__rowNum__" &&
              !key.startsWith("__EMPTY")
            ) {
              sheetHeaders.add(key);
            }
          });
        });

        const parsedHeaderSubjects = new Set<string>();
        const unknownHeaderSubjects: string[] = [];
        const matchedBatchSubjectIds = new Set<string>();

        sheetHeaders.forEach((key) => {
          const match =
            key.match(/^(.*?)\s*\(THEORY\)$/i) ||
            key.match(/^(.*?)\s*\(PERIODIC TEST\)$/i) ||
            key.match(/^(.*?)\s*\(NOTEBOOK\)$/i) ||
            key.match(/^(.*?)\s*\(SUBJECT ENRICHMENT\)$/i) ||
            key.match(/^(.*?)\s*\(PRACTICAL\)$/i) ||
            key.match(/^(.*?)\s*\(GRADE\)$/i);
          if (match) {
            const colSubject = match[1].trim();
            const normalized = colSubject.toLowerCase();
            if (!parsedHeaderSubjects.has(normalized)) {
              parsedHeaderSubjects.add(normalized);
              const resolved = resolveBatchSubject(colSubject);
              if (!resolved) {
                unknownHeaderSubjects.push(colSubject);
              } else {
                matchedBatchSubjectIds.add(resolved._id);
              }
            }
          }
        });

        if (parsedHeaderSubjects.size === 0) {
          setStudentsPayload([]);
          setFile(null);
          ErrorNotification(
            "No subject columns found. Please use the downloaded Excel template."
          );
          return;
        }

        if (unknownHeaderSubjects.length > 0) {
          setStudentsPayload([]);
          setFile(null);
          ErrorNotification(
            `Unknown subject columns for this batch: ${unknownHeaderSubjects.join(", ")}`
          );
          return;
        }

        const missingRequiredSubjects = batchSubjects.filter(
          (subject) => !matchedBatchSubjectIds.has(subject._id)
        );
        if (missingRequiredSubjects.length > 0) {
          setStudentsPayload([]);
          setFile(null);
          ErrorNotification(
            `Missing subject columns for this batch: ${missingRequiredSubjects
              .map((s) => (s.isOptional ? `${s.name} (Optional)` : s.name))
              .join(", ")}`
          );
          return;
        }

        let errorFound = false;

        const parseNumericMark = (
          rawVal: any,
          rowNum: number,
          studentLabel: string,
          subjectName: string,
          fieldLabel: string,
          min: number,
          max?: number
        ): number | null => {
          const strVal = String(rawVal ?? "").trim();
          if (strVal === "") return 0;

          const num = Number(strVal);
          if (Number.isNaN(num)) {
            errorFound = true;
            ErrorNotification(
              `Row ${rowNum} (${studentLabel}): Invalid number for ${subjectName} ${fieldLabel}.`
            );
            return null;
          }

          if (num < min || (max !== undefined && num > max)) {
            errorFound = true;
            const rangeText =
              max !== undefined ? `between ${min} and ${max}` : `>= ${min}`;
            ErrorNotification(
              `Row ${rowNum} (${studentLabel}): ${subjectName} ${fieldLabel} must be ${rangeText}.`
            );
            return null;
          }

          return num;
        };

        const payload = jsonData.map((student: any, index: number) => {
          const rowNum = index + 2;
          const name = String(student["Name"] ?? "").trim();
          const rawRoll = student["Roll No"];
          const rollStr =
            rawRoll === undefined || rawRoll === null
              ? ""
              : String(rawRoll).trim();

          const rollMatches = (stdRoll: number | string) => {
            const sRoll = String(stdRoll ?? "").trim();
            if (!rollStr || !sRoll) return false;
            if (sRoll.toLowerCase() === rollStr.toLowerCase()) return true;
            const n1 = Number(sRoll);
            const n2 = Number(rollStr);
            return Number.isFinite(n1) && Number.isFinite(n2) && n1 === n2;
          };

          const nameMatches = (stdName: string) =>
            Boolean(name) &&
            stdName.trim().toLowerCase() === name.toLowerCase();

          const matchedStudent =
            batchStudents.find(
              (std) => rollMatches(std.rollNumber) && nameMatches(std.name)
            ) ||
            batchStudents.find((std) => rollMatches(std.rollNumber)) ||
            batchStudents.find((std) => nameMatches(std.name));

          if (!matchedStudent) {
            errorFound = true;
            ErrorNotification(
              `Row ${rowNum}: Student "${name || "Unknown"}" (Roll No: ${rollStr || "N/A"}) not found in this batch.`
            );
            return null;
          }

          const presentRaw = String(student["Present Days"] ?? "").trim();
          const totalRaw = String(student["Total Days"] ?? "").trim();
          const presentDays = Number(presentRaw);
          const totalDays = Number(totalRaw);

          const attendanceInvalid =
            presentRaw === "" ||
            totalRaw === "" ||
            !Number.isInteger(presentDays) ||
            !Number.isInteger(totalDays) ||
            presentDays < 0 ||
            totalDays <= 0 ||
            presentDays > totalDays;

          if (attendanceInvalid) {
            errorFound = true;
            ErrorNotification(
              `Row ${rowNum} (${matchedStudent.name}): Please enter valid Present Days and Total Days.`
            );
            return null;
          }

          const subjectMap: Record<string, any> = {};
          const activitySubjectMap: Record<string, any> = {};
          const skillsSubjectMap: Record<string, any> = {};

          const ensureSubjectEntry = (subjectName: string) => {
            if (!subjectMap[subjectName]) {
              subjectMap[subjectName] = {
                subjectName,
                theory_marks: 0,
                practical_marks: 0,
                periodic_test: 0,
                note_book: 0,
                subject_enrichment: 0,
                grade: "",
              };
            }
          };

          Object.keys(student).forEach((rawKey) => {
            const key = rawKey.trim();
            if (
              key === "Name" ||
              key === "Roll No" ||
              key === "Present Days" ||
              key === "Total Days" ||
              key === "__rowNum__" ||
              key.startsWith("__EMPTY")
            ) {
              return;
            }

            let match: RegExpMatchArray | null = null;

            if ((match = key.match(/^(.*?)\s*\(THEORY\)$/i))) {
              const subject = match[1].trim();
              ensureSubjectEntry(subject);
              subjectMap[subject].theory_marks = student[rawKey];
            } else if ((match = key.match(/^(.*?)\s*\(PERIODIC TEST\)$/i))) {
              const subject = match[1].trim();
              ensureSubjectEntry(subject);
              subjectMap[subject].periodic_test = student[rawKey];
            } else if ((match = key.match(/^(.*?)\s*\(NOTEBOOK\)$/i))) {
              const subject = match[1].trim();
              ensureSubjectEntry(subject);
              subjectMap[subject].note_book = student[rawKey];
            } else if (
              (match = key.match(/^(.*?)\s*\(SUBJECT ENRICHMENT\)$/i))
            ) {
              const subject = match[1].trim();
              ensureSubjectEntry(subject);
              subjectMap[subject].subject_enrichment = student[rawKey];
            } else if ((match = key.match(/^(.*?)\s*\(PRACTICAL\)$/i))) {
              const subject = match[1].trim();
              ensureSubjectEntry(subject);
              subjectMap[subject].practical_marks = student[rawKey];
            } else if ((match = key.match(/^(.*?)\s*\(GRADE ACTIVITY\)$/i))) {
              const subject = match[1].trim();
              if (!activitySubjectMap[subject]) {
                activitySubjectMap[subject] = { subjectName: subject, grade: "" };
              }
              activitySubjectMap[subject].grade = String(
                student[rawKey] ?? ""
              ).trim();
            } else if ((match = key.match(/^(.*?)\s*\(GRADE SKILLS\)$/i))) {
              const subject = match[1].trim();
              if (!skillsSubjectMap[subject]) {
                skillsSubjectMap[subject] = { subjectName: subject, grade: "" };
              }
              skillsSubjectMap[subject].grade = String(
                student[rawKey] ?? ""
              ).trim();
            } else if ((match = key.match(/^(.*?)\s*\(GRADE\)$/i))) {
              const subject = match[1].trim();
              ensureSubjectEntry(subject);
              subjectMap[subject].grade = String(student[rawKey] ?? "").trim();
            }
          });

          const rawMarks = Object.values(subjectMap);

          if (!rawMarks.length) {
            errorFound = true;
            ErrorNotification(
              `Row ${rowNum} (${matchedStudent.name}): No subject columns found. Please use the downloaded Excel template.`
            );
            return null;
          }

          const invalidSubjects = rawMarks.filter(
            (item: any) => !resolveBatchSubject(item.subjectName ?? "")
          );

          if (invalidSubjects.length > 0) {
            errorFound = true;
            ErrorNotification(
              `Invalid subjects for this batch: ${invalidSubjects
                .map((item: any) => item.subjectName)
                .join(", ")}`
            );
            return null;
          }

          const validatedMarks: any[] = [];
          for (const item of rawMarks) {
            const matchedSubject = resolveBatchSubject(item.subjectName ?? "");
            if (!matchedSubject) {
              errorFound = true;
              ErrorNotification(
                `Row ${rowNum} (${matchedStudent.name}): Subject "${item.subjectName}" does not belong to this batch.`
              );
              return null;
            }
            const subjectType = getSubjectType(
              matchedSubject.name,
              matchedSubject.type,
              matchedSubject._id
            );
            if (isCoScholastic(subjectType)) {
              validatedMarks.push({
                ...item,
                subjectId: matchedSubject._id,
                subjectName: matchedSubject.name,
                subjectType,
                isOptional: matchedSubject.isOptional,
                theory_marks: 0,
                periodic_test: 0,
                note_book: 0,
                subject_enrichment: 0,
                practical_marks: 0,
                obtained_marks: 0,
                grade: String(item.grade ?? "").trim(),
              });
              continue;
            }

            const theory = parseNumericMark(
              item.theory_marks,
              rowNum,
              matchedStudent.name,
              matchedSubject.name,
              "Theory",
              0
            );
            const periodic = parseNumericMark(
              item.periodic_test,
              rowNum,
              matchedStudent.name,
              matchedSubject.name,
              "Periodic Test",
              0,
              10
            );
            const notebook = parseNumericMark(
              item.note_book,
              rowNum,
              matchedStudent.name,
              matchedSubject.name,
              "Notebook",
              0,
              5
            );
            const enrichment = parseNumericMark(
              item.subject_enrichment,
              rowNum,
              matchedStudent.name,
              matchedSubject.name,
              "Subject Enrichment",
              0,
              5
            );

            if (
              theory === null ||
              periodic === null ||
              notebook === null ||
              enrichment === null
            ) {
              return null;
            }

            validatedMarks.push({
              ...item,
              subjectId: matchedSubject._id,
              subjectName: matchedSubject.name,
              subjectType,
              isOptional: matchedSubject.isOptional,
              theory_marks: theory,
              periodic_test: periodic,
              note_book: notebook,
              subject_enrichment: enrichment,
              grade: "",
            });
          }

          const marks = getNormalizedMarks(validatedMarks);
          const overall = calculateOverall(marks);
          const rawActivity = Object.values(activitySubjectMap);
          const rawSkills = Object.values(skillsSubjectMap);

          return {
            name: selectedExam,
            batch: props.batchId,
            student: matchedStudent._id,
            marks,
            date: resultDate ? resultDate.toISOString() : null,
            rollNumber: rollStr || String(matchedStudent.rollNumber ?? ""),
            session: session,
            presentDays,
            totalDays,
            activity: rawActivity,
            skills: rawSkills,
            ...overall,
          };
        });

        const finalPayload = payload.filter((p: any) => p !== null);

        if (errorFound || finalPayload.length === 0) {
          setStudentsPayload([]);
          setFile(null);
          return;
        }

        setStudentsPayload(finalPayload);
        SuccessNotification(
          `File processed successfully (${finalPayload.length} students ready)`
        );
      } catch (err) {
        console.error("Excel parse error:", err);
        setStudentsPayload([]);
        setFile(null);
        ErrorNotification("Failed to read Excel file. Please check the file format.");
      }
    };

    reader.readAsArrayBuffer(selectedFile);
  };

  const CreateMarksheet = () => {
    if (studentsPayload.length === 0) {
      ErrorNotification("No valid data found!");
      return;
    }

    if (!selectedExam || !resultDate || !session.trim()) {
      ErrorNotification("Please select Exam, Result Date, and Session!");
      return;
    }

    const finalPayload = studentsPayload.map((item) => ({
      ...item,
      name: selectedExam,
      date: resultDate.toISOString(),
      session: session.trim(),
    }));

    setIsUploading(true);
    CreateExamMarksheetForExcel(finalPayload)
      .then((x: any) => {
        const newMarksheets = x
          .map((item: any) => item?.marksheet)
          .filter(Boolean);

        setAllMarksheet((prev) => [...prev, ...newMarksheets]);
        setFilterExam(selectedExam);

        SuccessNotification("Marksheet Created Success!!");
        setFile(null);
        setStudentsPayload([]);
        setOpenUploadModal(false);
      })
      .catch((e: any) => {
        console.log(e);
        ErrorNotification(
          e?.response?.data?.message ||
            e?.message ||
            "Failed to create marksheets!"
        );
      })
      .finally(() => {
        setIsUploading(false);
      });
  };

  const HandleDeleteMarksheet = () => {
    if (!selectedMarksheetId) {
      ErrorNotification("Marksheet id missing!");
      return;
    }

    DeleteMarksheet(selectedMarksheetId)
      .then((x: any) => {
        console.log("delete response :", x);

        // state se remove
        setAllMarksheet((prev: any) =>
          prev.filter((item: any) => item._id !== selectedMarksheetId),
        );

        SuccessNotification("Marksheet Deleted Successfully!");

        setDeleteModalOpen(false);
        setSelectedMarksheetId("");
      })
      .catch((e: any) => {
        console.log(e);

        ErrorNotification("Failed to delete marksheet!");
        setDeleteModalOpen(false);
      });
  };
  //table me filter kiya data
  const filteredMarksheet = filterExam
    ? allMarksheet.filter((item) => item.name === filterExam || item.name === filterExam + " Exam")
    : [];

  return (
    <>
      <Stack w={"100%"} mt={20}>
        <Box
          p={20}
          style={{
            borderRadius: "16px",
            background: "#EEF3FF",
            border: "1px solid #DCE7FF",
          }}
        >
          <Flex
            justify="space-between"
            align={isMobile ? "flex-start" : "center"}
            direction={isMobile ? "column" : "row"}
            gap={16}
          >
            <Flex align="center" gap={14}>
              <Flex
                align="center"
                justify="center"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "12px",
                  background: "#FFFFFF",
                }}
              >
                <IconClipboardList size={22} color="#2F6FED" />
              </Flex>
              <Stack gap={2}>
                <Text fw={700} fz={22} c="#1B2559">
                  Marksheet
                </Text>
                <Text fz={13} c="#5B6B8C">
                  Review results, publish marks, and manage student records.
                </Text>
              </Stack>
            </Flex>

            <Flex
              gap={10}
              direction={isMobile ? "column" : "row"}
              w={isMobile ? "100%" : "auto"}
            >
              <Button
                variant="default"
                radius={10}
                fullWidth={isMobile}
                styles={{
                  root: {
                    border: "1px solid #E2E8F0",
                    fontWeight: 600,
                    color: "#33415C",
                  },
                }}
                onClick={() => setOpenUploadModal(true)}
              >
                Upload File
              </Button>
              <Button
                radius={10}
                fullWidth={isMobile}
                styles={{
                  root: {
                    background: "linear-gradient(135deg, #4F7CFB 0%, #2F6FED 100%)",
                    border: 0,
                    fontWeight: 600,
                  },
                }}
                onClick={() => setOpenSingleStudentModal(true)}
              >
                + Single Student
              </Button>
            </Flex>
          </Flex>
        </Box>

        {/* 🔹 Top Buttons */}
        <Flex
          justify="flex-end"
          align="center"
          mt={4}
          direction={isMobile ? "column" : "row"}
          gap={isMobile ? 10 : 0}
        >
          {/* Right dropdown */}
          <Select
            placeholder="Select Exam"
            data={["Mid TERM", "Annual TERM"]}
            value={filterExam}
            onChange={setFilterExam}
            radius={10}
            // w={200}
            w={isMobile ? "100%" : 200}
          />
        </Flex>

        {/* 🔹 Table Container */}
        <Box
          style={{
            overflowX: "auto",
            borderRadius: "16px",
            border: "1px solid #F1F4F9",
          }}
        >
          <Table
            w={"100%"}
            mt={8}
            bg={"white"}
            // verticalSpacing="md"
            // horizontalSpacing="xl"

            // fz={18}
            verticalSpacing={isMobile ? "sm" : "md"}
            horizontalSpacing={isMobile ? "sm" : "xl"}
            fz={isMobile ? 14 : 18}
          >
            {/* 🔹 Table Header */}
            <Table.Thead
              bg={"#F7F9FC"}
              style={{
                borderBottom: "1px solid #EEF1F6",
              }}
            >
              <Table.Tr>
                <Table.Th
                  ta="left"
                  style={{
                    fontFamily: "Roboto",
                    fontWeight: 600,
                    color: "#64748B",
                    fontSize: 13,
                  }}
                >
                  Name
                </Table.Th>
                <Table.Th
                  ta="center"
                  style={{
                    fontFamily: "Roboto",
                    fontWeight: 600,
                    color: "#64748B",
                    fontSize: 13,
                    whiteSpace: "nowrap",
                  }}
                >
                  Roll Nomber
                </Table.Th>
                <Table.Th
                  ta="center"
                  style={{
                    fontFamily: "Roboto",
                    fontWeight: 600,
                    color: "#64748B",
                    fontSize: 13,
                  }}
                >
                  Status
                </Table.Th>
                <Table.Th
                  ta="center"
                  style={{
                    fontFamily: "Roboto",
                    fontWeight: 600,
                    color: "#64748B",
                    fontSize: 13,
                  }}
                >
                  Grade
                </Table.Th>
                <Table.Th
                  ta="center"
                  style={{
                    fontFamily: "Roboto",
                    fontWeight: 600,
                    color: "#64748B",
                    fontSize: 13,
                  }}
                >
                  Action
                </Table.Th>
              </Table.Tr>
            </Table.Thead>

            {/* 🔹 Table Body */}
            <Table.Tbody style={{ width: "100%" }}>
              {!filterExam && (
                <Table.Tr>
                  <Table.Td colSpan={5} ta="center">
                    Please select exam to view results
                  </Table.Td>
                </Table.Tr>
              )}
              {filterExam &&
                filteredMarksheet.map((item: any, index) => (
                  <Table.Tr
                    key={index}
                    style={{
                      textAlign: "center",
                      fontFamily: "Nunito",
                      borderBottom: "1px solid #F1F5F9",
                    }}
                  >
                    <Table.Td
                      ta="left"
                      style={{
                        color: "#1B2559",
                        fontWeight: 600,
                        padding: "1rem",
                      }}
                    >
                      {item.student?.name}
                    </Table.Td>
                    <Table.Td
                      ta="center"
                      style={{
                        color: "#64748B",
                        fontWeight: 500,
                        padding: "1rem",
                      }}
                    >
                      {item.student?.rollNumber}
                    </Table.Td>
                    <Table.Td
                      ta="center"
                      style={{
                        padding: "1rem",
                      }}
                    >
                      <Badge
                        variant="light"
                        radius="xl"
                        size="lg"
                        styles={{
                          root: {
                            textTransform: "none",
                            backgroundColor:
                              item.status === "Pass" ? "#EAF7EE" : "#FDEDED",
                            color:
                              item.status === "Pass" ? "#1E8E3E" : "#D93025",
                          },
                        }}
                      >
                        {item.status}
                      </Badge>
                    </Table.Td>
                    <Table.Td
                      ta="center"
                      style={{
                        padding: "1rem",
                      }}
                    >
                      <Badge
                        variant="light"
                        radius="xl"
                        size="lg"
                        color="grape"
                        styles={{
                          root: {
                            textTransform: "none",
                          },
                        }}
                      >
                        {item.overallGrade}
                      </Badge>
                    </Table.Td>
                  
                    <Table.Td
                      ta="center"
                      style={{
                        color: "#00000098",
                        fontWeight: 500,
                        padding: "1rem",
                      }}
                    >
                      <Menu shadow="md" width={180} position="bottom-end">
                        <Menu.Target>
                          <ActionIcon variant="subtle" color="gray">
                            <IconDotsVertical size={22} />
                          </ActionIcon>
                        </Menu.Target>

                        <Menu.Dropdown>
                       
                          <Menu.Item

    onClick={async () => {
    try {
      // 1. Central QR Code URL (uses unpredictable central verificationId when registered)
       const url = item.verificationId
         ? `https://shikshapay.cloud/verify/${item.verificationId}`
         : `https://shikshapay.cloud/marksheet/${item._id}`;
      const qr = await QRCode.toDataURL(url);


      // 2. Get Student Details
      const res: any = await GetStudentDetail(item.student._id);
      const student = res?.student;

      if (!student) {
        ErrorNotification("Student details not found.");
        return;
      }

      // 3. Get Institute Details
      const instituteData = student.instituteId;

      // 4. Get Selected Marksheet Design IDs
      const midTermDesignId =
        instituteData?.midTermMarksheetDesignId;

      const annualTermDesignId =
        instituteData?.annualTermMarksheetDesignId;

        console.log("student : ",student,instituteData);
        
     
    //     // 3. Convert images to base64
      const base64Photo = await getBase64Image(student.profilePic);
      // const base64Logo = await getBase64Image(instituteData?.logo);
        const base64Logo = await getBase64Image(student.instituteId?.logo);
      const base64Signature = await getBase64Image(
        instituteData?.signature
      );

      // 6. Common Data
       const commonData = {
        instituteName: instituteData?.name || institute?.name,
        batchName: item.batch?.name,
        studentName: student.name || item.student?.name,
        rollNumber: item.student?.rollNumber,
        enrolment: item.student?.enrollmentNo,
        fName: student.parentName,
        mName: student.motherName,
        height: student.height,
        weight: student.weight,
        address: student.address,
        parentNumber: student.parentNumber,
        dob: formatDate(student.dateOfBirth),
        photo: base64Photo,
        instituteLogo: base64Logo,
        principalSignature: base64Signature,
        instituteAdress: instituteData?.address,
        institutePhone: instituteData?.institutePhoneNumber,
        qr,
      };

      const currentMarks = getNormalizedMarks(item?.marks ?? []);
const currentSummary = calculateOverall(currentMarks);

      // 7. Current Marksheet Data
      const currentMarksheet = {
        ...commonData,

        examName: item?.name ?? "",
        activity: item?.activity ?? [],
        skills: item?.skills ?? [],
        
        
marks: currentMarks,
totalMarks: currentSummary.totalMarks,
percentage: currentSummary.percentage,
overallGrade: currentSummary.overallGrade,
status: currentSummary.status,
allsubjecttotal: currentMarks.filter(
  (mark: any) => !isCoScholastic(mark.subjectType)
).length * 100,

        date: item?.date
          ? new Date(item.date).toLocaleDateString("en-GB")
          : "",

        session: item?.session,
        presentDays: item?.presentDays ?? 0,
totalDays: item?.totalDays ?? 0,
      };

      // 8. Select Marksheet Design
      let html = "";

      const examName = item?.name?.toLowerCase() ?? "";

      console.log("examName : ",examName);
      

      const isMidTerm = examName.includes("mid");
      const isAnnualTerm = examName.includes("annual");

      // ==========================================
      // MID TERM MARKSHEET
      // ==========================================
      if (isMidTerm) {
        console.log("yes it is mid term............");
        
        html = getMidTermMarksheetHtml(
          currentMarksheet,
          midTermDesignId
        );

        if (!html) {
          ErrorNotification(
            `No matching Mid Term design found: ${
              midTermDesignId || "not selected"
            }`
          );
          return;
        }
      }

      // ==========================================
      // ANNUAL TERM MARKSHEET
      // ==========================================
      else if (isAnnualTerm) {
        console.log("yes it is annual term............");
        let midMarksheet: any = null;

        // Fetch Mid Term Marksheet
        try {
          const midResponse: any = await GetMidExamMarksheet(
            item?.batch?._id ?? props.batchId,
            item?.student?._id
          );

          midMarksheet =
            midResponse?.marksheet ??
            midResponse?.data?.marksheet ??
            null;
        } catch (error) {
          console.error(
            "Mid Term marksheet fetch error:",
            error
          );

          ErrorNotification(
            "Unable to fetch Mid Term marksheet."
          );
          return;
        }

        if (!midMarksheet?.marks?.length) {
          ErrorNotification(
            "Mid Term marksheet not found. Please create the Mid Term marksheet first."
          );
          return;
        }
const term1Marks = getNormalizedMarks(midMarksheet?.marks ?? []);
const term1Summary = calculateOverall(term1Marks);
        // Prepare Term 1 Data
        const term1 = {
          ...commonData,

          examName: midMarksheet?.name ?? "Mid Term",
          activity: midMarksheet?.activity ?? [],
          skills: midMarksheet?.skills ?? [],
          
        
          marks: term1Marks,
totalMarks: term1Summary.totalMarks,
percentage: term1Summary.percentage,
overallGrade: term1Summary.overallGrade,
status: term1Summary.status,
allsubjecttotal: term1Marks.filter(
  (mark: any) => !isCoScholastic(mark.subjectType)
).length * 100,

          date: midMarksheet?.date
            ? new Date(
                midMarksheet.date
              ).toLocaleDateString("en-GB")
            : "",

          session: midMarksheet?.session,
          presentDays: midMarksheet?.presentDays ?? 0,
totalDays: midMarksheet?.totalDays ?? 0,
        };

        // Prepare Term 2 Data
        const term2 = currentMarksheet;

        // Generate Annual Marksheet According to Design
        html = getAnnualTermMarksheetHtml(
          term1,
          term2,
          annualTermDesignId
        );

        if (!html) {
          ErrorNotification(
            `No matching Annual Term design found: ${
              annualTermDesignId || "not selected"
            }`
          );
          return;
        }
      } else {
        ErrorNotification(
          `Unsupported exam: ${item?.name ?? "Unknown"}`
        );
        return;
      }

      // ==========================================
      // 9. Validate Generated HTML
      // ==========================================
      if (!html) {
        ErrorNotification(
          "Failed to generate marksheet."
        );
        return;
      }

      // ==========================================
      // 10. Open Print Window
      // ==========================================
      const printWindow = window.open("", "_blank");

      if (!printWindow) {
        ErrorNotification(
          "Please allow pop-ups to print the marksheet."
        );
        return;
      }

      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();

      // ==========================================
      // 11. Print Marksheet
      // ==========================================
      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };

      // Fallback for HTML that loads before onload is assigned
      setTimeout(() => {
        if (!printWindow.closed) {
          printWindow.focus();
        }
      }, 500);
    } catch (error) {
      console.error("Marksheet generation error:", error);

      ErrorNotification(
        "Something went wrong while generating the marksheet."
      );
    }
  }}

>
  Download
</Menu.Item>

                          {/* DELETE */}
                          <Menu.Item
                            color="red"
                            leftSection={<IconTrash size={18} />}
                            onClick={() => {
                              console.log("Delete clicked", item._id);
                              setSelectedMarksheetId(item._id);

                              // yaha delete API lagegi
                              setDeleteModalOpen(true);
                            }}
                          >
                            Delete
                          </Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    </Table.Td>
                  </Table.Tr>
                ))}
            </Table.Tbody>
          </Table>
        </Box>
      </Stack>

      <Modal
        opened={openUploadModal}
        onClose={() => {
          setOpenUploadModal(false);
          setFile(null);
          setStudentsPayload([]);
        }}
        title="Upload Marksheet"
        centered
        size="lg"
      >
        <Stack>
          <Flex gap={20} align="flex-end">
            {/* 🔹 Select Exam */}
            <Select
              placeholder="Select Exam"
              label="Select Exam"
              data={["Mid TERM", "Annual TERM"]}
              value={selectedExam}
              onChange={setSelectedExam}
              w={200}
            />
            <DateInput
              placeholder="Select Result Date"
              value={resultDate}
              onChange={setResultDate}
              label="Result Date"
              w={200}
            />
            <TextInput
              placeholder="2026-2027"
              label="Session"
              value={session}
              onChange={(e) => setSession(e.target.value)}
              w={200}
            />
          </Flex>
          <Box>
            <Flex
              align="center"
              justify="space-between"
              gap={20}
              direction={isMobile ? "column" : "row"}
            >
              {/* 🔹 LEFT IMAGE */}
              {!isMobile && (
                <Image
                  src="/modallogo.jpeg"
                  alt="upload"
                  style={{ width: "60%", maxHeight: 180, objectFit: "contain" }}
                />
              )}

              {/* 🔹 RIGHT CONTENT */}
              <Stack w={isMobile ? "100%" : "60%"}>
                <Text fw={700} fz={20}>
                  Upload Excel File
                </Text>

                <Text c="dimmed" fz={14}>
                  Generate marksheets for multiple students at once.
                </Text>
                {batchSubjects.length > 0 && (
                  <Text fz={12} c="blue" fw={500}>
                    Subjects loaded: {batchSubjects.length} (
                    {batchSubjects.filter((s) => !s.isOptional).length} compulsory,{" "}
                    {batchSubjects.filter((s) => s.isOptional).length} optional)
                  </Text>
                )}
                {/* 🔹 Drag & Drop Box */}
                <Box
                  style={{
                    border: "1px dashed #ccc",
                    borderRadius: "10px",
                    padding: "20px",
                    textAlign: "center",
                    backgroundColor: "#fff",
                  }}
                >
                  <Text mb={8}>⬆️</Text>

                  <Group justify="center" gap={6}>
                    <Text fz={14}>Drag & drop your file here or</Text>

                    <Button
                      size="xs"
                      variant="light"
                      disabled={!selectedExam} // 👈 condition
                      onClick={() =>
                        document.getElementById("fileInput")?.click()
                      }
                    >
                      Browse
                    </Button>
                  </Group>
                  <input
                    id="fileInput"
                    type="file"
                    accept=".xlsx,.xls"
                    style={{ display: "none" }}
                    onClick={(e: any) => {
                      e.target.value = "";
                    }}
                    onChange={(e: any) => {
                      const selectedFile = e.target.files?.[0];
                      setFile(selectedFile ?? null);

                      if (selectedFile) {
                        handleFileUpload(selectedFile);
                      }
                    }}
                    disabled={!selectedExam}
                  />
                  {file && studentsPayload.length > 0 && (
                    <Text fz={12} c="green" fw={600} mt={8}>
                      {file.name} ({studentsPayload.length} students ready)
                    </Text>
                  )}
                </Box>
              </Stack>
            </Flex>
          </Box>

          <Button
            fullWidth
            mt={15}
            size="md"
            style={{
              background: "linear-gradient(135deg, #4B65F6, #6A5ACD)",
            }}
            loading={isUploading}
            disabled={
              !file ||
              !selectedExam ||
              !resultDate ||
              !session.trim() ||
              studentsPayload.length === 0 ||
              isUploading
            }
            onClick={() => CreateMarksheet()}
          >
            Upload & Generate
          </Button>
{/* 
          {institute.isAcadmy ? (
            <a
              href="https://docs.google.com/uc?export=download&id=1NhUESVU2B8mEVI67KR2QrFr2jdmSD9lf"
              style={{ textDecoration: "none" }}
            >
              <Text
                ta="center"
                mt={5}
                style={{
                  fontSize: "14px",
                  color: "#6A5ACD",
                  fontWeight: 500,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Download the sample excel file
              </Text>
            </a>
          ) : (
            <a
              href="https://docs.google.com/spreadsheets/d/19AWkBwps-5Rxr_lL_FH-zF2vKcbPWNTu/export?format=xlsx"
              style={{ textDecoration: "none" }}
            >
              <Text
                ta="center"
                mt={5}
                style={{
                  fontSize: "14px",
                  color: "#6A5ACD",
                  fontWeight: 500,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Download the sample excel file
              </Text>
            </a>
          )} */}

          
<Text
  ta="center"
  mt={5}
  onClick={handleDownloadTemplate}
  style={{
    fontSize: "14px",
    color: "#6A5ACD",
    fontWeight: 500,
    cursor: "pointer",
    textDecoration: "underline",
  }}
>
  Download the sample excel file
</Text>

        </Stack>
      </Modal>

      <SingleStudentModal
        opened={openSingleStudentModal}
        onClose={() => setOpenSingleStudentModal(false)}
        // subjects={props.subjects ?? []}
        batchId={props.batchId}
        batchStudents={batchStudents}
        refreshData={(data) => {
          setAllMarksheet((prev) => [...prev, data]);
        }}
      />
      <Modal
        opened={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title={
          <Text fw={700} style={{ color: "#c0392b" }}>
            Delete Marksheet
          </Text>
        }
        centered
        radius="lg"
        size="sm"
      >
        <Stack>
          <Text size="sm" c="dimmed">
            Are you sure you want to delete this marksheet? This action cannot
            be undone.
          </Text>

          <Group justify="flex-end" gap="sm">
            {/* Cancel Button */}
            <Button
              variant="default"
              radius="md"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </Button>

            {/* Delete Button */}
            <Button
              color="red"
              radius="md"
              leftSection={<IconTrash size={14} />}
              onClick={() => {
                setDeleteModalOpen(false);
                HandleDeleteMarksheet();

                // future me delete API yaha lagegi
              }}
            >
              Delete
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
};

export default Marksheet;
