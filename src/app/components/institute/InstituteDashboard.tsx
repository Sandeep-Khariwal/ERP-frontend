"use client";

import {
  Box,
  Button,
  Card,
  Flex,
  LoadingOverlay,
  Modal,
  MultiSelect,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { InstituteProfile } from "../dashboard/InstituteStaff";
import { InstituteDetailsCards } from "../dashboard/InstituteDetailsCards";
import {
  InstituteBatchesSection,
  UserType,
} from "../dashboard/InstituteBatchesSection";
import { useMediaQuery } from "@mantine/hooks";
import { useEffect, useState } from "react";
import {
  CreateBatchAndSubjects,
  EditBatchAndSubjects,
  GetAccountByToken,
  GetInstituteDashboardBatches,
} from "@/axios/institute/instituteSlice";
import { useAppDispatch, useAppSelector } from "@/app/redux/redux.hooks";
import { EditCourseFeeModal } from "./EditCourseFeeModal";
import { InstituteInsideBatch } from "./insideBatch/InstituteInsideBatch";
import {
  ErrorNotification,
  hasCommonUniqueElement,
  SuccessNotification,
} from "@/app/helperFunction/Notification";
import { Notifications } from "@mantine/notifications";
import { IconCaretDownFilled } from "@tabler/icons-react";
import { DeleteTheBatch, EditTheBatchName } from "@/axios/batch/BatchPutApi";
import { setAdminDetails } from "@/app/redux/slices/adminSlice";
import { setDetails } from "@/app/redux/slices/instituteSlice";
import { UserTypes } from "@/enums";
import { usePathname, useRouter } from "next/navigation";
import NoticeBoard from "./notice/NoticeBoard";
import { GetInstituteSubjects } from "@/axios/institute/InstituteGetApi";
import { EditBatchSubjectsModal } from "../dashboard/EditBatchSubjectsModal";
import { InstituteStudentsPage } from "../institute/student/InstituteStudentsPage";
import { GetFranchiseOverview } from "@/axios/franchise/franchiseApi";
import { Bell, Search } from "lucide-react";

export interface Batch {
  id: string;
  name: string;
  subjects: { _id: string; name: string }[];
  optionalSubjects: { _id: string; name: string }[];
  noOfTeachers: number;
  noOfStudents: number;
  teacherInitials: string[];
  studentInitials: string[];
}

export const InstituteDashboard = (props: {
  isShowTopCard?: boolean;
  onOpenFranchise?: () => void;
}) => {
  const isMd = useMediaQuery(`(max-width: 968px)`);
  const isLg = useMediaQuery(`(max-width: 1024px)`);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [openAddBatchModal, setOpenAddBatchModal] = useState<boolean>(false);
  const [openEditCourseFee, setOpenEditCourseFee] = useState<boolean>(false);
  const [openEditBatchSubjectsModal, setOpenEditBatchSubjectsModal] = useState<boolean>(false);
  const [batchForSubjectEdit, setBatchForSubjectEdit] = useState<{ id: string; name: string } | null>(null);
  const [batchName, setBatchName] = useState<string>("");
  const dispatch = useAppDispatch();
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedOptionalSubjects, setSelectedOptionalSubjects] = useState<
    string[]
  >([]);
  const institute = useAppSelector(
    (state: any) => state.instituteSlice.instituteDetails,
  );

  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>();
  const [batchId, setBatchId] = useState<string | null>(null);
  const [deleteBatchId, setDeleteBatchId] = useState<string>("");
  const [batchDeleteWarning, setBatchDeleteWarning] = useState<boolean>(false);
  const [editBatchDetails, setEditBatchDetails] = useState<boolean>(false);
  const [editBatchId, setEditBatchId] = useState<string>("");
  const [openStudentsPage, setOpenStudentsPage] = useState<boolean>(false);
  const [batchSearch, setBatchSearch] = useState<string>("");
  const [noticeCount, setNoticeCount] = useState<number>(0);
  const [canCreateFranchiseLive, setCanCreateFranchiseLive] = useState<
    boolean | null
  >(null);
  const navigation = useRouter();

  const pathname = usePathname();
  const prefix = pathname ? pathname.split("-")[0] : null;
  const typ = prefix?.split("/")[2];

  const adminDetails = useAppSelector(
    (state: any) => state.adminSlice.adminDetails,
  );

  const userType: UserTypes =
    adminDetails?.role?.toLowerCase() === "user"
      ? UserTypes.USER
      : UserTypes.ADMIN;

  const getAccountByToken = () => {
    setIsLoading(true);
    GetAccountByToken()
      .then((x: any) => {
        const { data } = x;

        setIsLoading(false);
        const instObj =
          data?.institute && typeof data.institute === "object"
            ? data.institute
            : null;
        dispatch(
          setAdminDetails({
            name: data.name,
            _id: data._id,
            phone:
              data.phone ||
              instObj?.institutePhoneNumber ||
              adminDetails?.phone ||
              "",
            institute: instObj?._id || data.institute,
            email: data.email ?? adminDetails?.email,
            role: data.role || adminDetails?.role || "ADMIN",
            permissions: data.permissions || adminDetails?.permissions || [],
          }),
        );
        if (instObj) {
          dispatch(
            setDetails({
              name: instObj.name,
              _id: instObj._id,
              phoneNumber: instObj.institutePhoneNumber,
              address: instObj.address,
              logo: instObj.logo,
              featureAccess: instObj.accessFeatures,
              email: data.email ?? instObj.email,
              gst: instObj.gst,
              isAcadmy: instObj.isAcadmy,
              instituteType: instObj.instituteType,
              parentInstituteId: instObj.parentInstituteId,
              branchCode: instObj.branchCode,
              approvalStatus: instObj.approvalStatus,
              franchiseSettings: instObj.franchiseSettings,
            }),
          );
        }
        if ((data?.role || adminDetails?.role || "").toLowerCase() !== "user") {
          GetFranchiseOverview()
            .then((res: any) => {
              setCanCreateFranchiseLive(Boolean(res?.canCreateFranchise));
            })
            .catch(() => {
              setCanCreateFranchiseLive(null);
            });
        }
      })
      .catch((e) => {
        setIsLoading(false);
        console.log(e);
      });
  };

  useEffect(() => {
    if (institute?._id) {
      getAllInstituteBatches();
    }
  }, [institute?._id]);

  useEffect(() => {
    let active = true;
    if (!institute?._id || userType !== UserTypes.ADMIN) {
      setCanCreateFranchiseLive(false);
      return;
    }
    GetFranchiseOverview()
      .then((res: any) => {
        if (active) {
          setCanCreateFranchiseLive(Boolean(res?.canCreateFranchise));
        }
      })
      .catch(() => {
        if (active) {
          setCanCreateFranchiseLive(null);
        }
      });
    return () => {
      active = false;
    };
  }, [institute?._id, userType]);

  const fallbackCanCreateFranchise =
    userType === UserTypes.ADMIN &&
    !institute?.parentInstituteId &&
    !["BRANCH", "FRANCHISE"].includes(institute?.instituteType || "") &&
    institute?.franchiseSettings?.allowBranchCreation !== false &&
    (institute?.franchiseSettings?.allowBranchCreation === true ||
      institute?.instituteType === "PARENT_ACADEMY" ||
      institute?.instituteType === "MAIN");

  const showCreateFranchiseButton = Boolean(
    props.onOpenFranchise &&
      (canCreateFranchiseLive !== null
        ? canCreateFranchiseLive
        : fallbackCanCreateFranchise),
  );

  useEffect(() => {
    if (openAddBatchModal) {
      getSubjects();
    }
  }, [openAddBatchModal]);

  

  const [subjectOptions, setSubjectOptions] = useState<
    { value: string; label: string; type: string; }[]
  >([]);

  const getSubjects = () => {
    if (!institute?._id) return;
    GetInstituteSubjects()
      .then((res: any) => {
        const formatted = (res.subjects || []).map((sub: any) => ({
          value: sub.value,
          label: sub.label,
                  type: sub.type,

        }));
        setSubjectOptions(formatted);
      })
      .catch((e) => console.log(e));
  };

  const getAllInstituteBatches = () => {
    setIsLoading(true);
    GetInstituteDashboardBatches(institute._id)
      .then((x: any) => {
        const { batches } = x;
        setIsLoading(false);
        const allBatches = batches.map((b: any) => {
          return {
            id: b._id,
            name: b.name,
            subjects: b.subjects,
            optionalSubjects: b.optionalSubjects,
            noOfTeachers: b.teacherCount,
            noOfStudents: b.studentCount,
            teacherInitials: b.teacherInitials,
            studentInitials: b.studentInitials,
          };
        });
        setBatches(allBatches);
      })
      .catch((e) => {
        setIsLoading(false);
        console.log(e);
        if (e.status === 404) {
          navigation.push("/auth");
        }
        if (e.status === 401) {
          navigation.push("/auth");
        }
        if (e.status === 403) {
          ErrorNotification("Subscription has been expired!!");
          navigation.push("/pricing");
        }
      });
  };

  const createBatch = () => {
    if (hasCommonUniqueElement(selectedSubjects, selectedOptionalSubjects)) {
      ErrorNotification("Subjects and optional subjects should not same!");
      return;
    }
    if (!batchName) {
      ErrorNotification("Batch name is required!");
      return;
    }

    if (editBatchDetails) {
      setIsLoading(true);
      EditBatchAndSubjects(editBatchId, {
        batchName,
        subjects: selectedSubjects,
        optionalSubjects: selectedOptionalSubjects,
      })
        .then((x: any) => {
          SuccessNotification("Batch updated!!");
          const { data } = x;
          const newBatch = {
            id: data._id,
            name: data.name,
            subjects: data.subjects,
            noOfTeachers: data.teachers.length,
            noOfStudents: data.students.length,
            optionalSubjects: data.optionalSubjects,
            teacherInitials: data.teachers
              .slice(0, 2)
              .map((teacher: any) => teacher.name[0]),
            studentInitials: data.students
              .slice(0, 2)
              .map((student: any) => student.name[0]),
          };
          const editedBatch = batches.filter((b) => b.id !== editBatchId);
          setBatches([...editedBatch, newBatch]);
          setOpenAddBatchModal(false);
          setIsLoading(false);
          getAllInstituteBatches();
        })
        .catch((e) => {
          setOpenAddBatchModal(false);
          setIsLoading(false);
          console.log(e);
        });
    } else {
      setIsLoading(true);
      CreateBatchAndSubjects({
        batchName,
        subjects: selectedSubjects,
        optionalSubjects: selectedOptionalSubjects,
        instituteId: institute._id,
      })
        .then((x: any) => {
          SuccessNotification("Batch created!!");
          const { data } = x;
          const newBatch = {
            id: data._id,
            name: data.name,
            subjects: data.subjects,
            noOfTeachers: data.teachers.length,
            noOfStudents: data.students.length,
            optionalSubjects: data.optionalSubjects,
            teacherInitials: data.teachers
              .slice(0, 2)
              .map((teacher: any) => teacher.name[0]),
            studentInitials: data.students
              .slice(0, 2)
              .map((student: any) => student.name[0]),
          };
          setBatches((prevBatches) => [...prevBatches, newBatch]);
          setBatchId(data._id);
          setOpenAddBatchModal(false);
          setOpenEditCourseFee(true);
          setIsLoading(false);
          getAllInstituteBatches();
        })
        .catch((e) => {
          setOpenAddBatchModal(false);
          setIsLoading(false);
          console.log(e);
        });
    }
  };

  const onSelectSubjects = (data: string[]) => {
    setSelectedSubjects(data);
  };

  const deleteTheBatch = () => {
    setIsLoading(true);
    DeleteTheBatch(deleteBatchId)
      .then(() => {
        setBatchDeleteWarning(false);
        setIsLoading(false);
        setBatches((prev) => {
          return prev.filter((b) => b.id !== deleteBatchId);
        });
        SuccessNotification("Batch deleted!!");
      })
      .catch((e) => {
        console.log(e);
        setIsLoading(false);
      });
  };

  const updateTheBatchName = (id: string, name: string) => {
    setIsLoading(true);
    EditTheBatchName(id, name)
      .then(() => {
        setIsLoading(false);
        const updatedBatches = batches.map((batch) => {
          if (batch.id === id) {
            return { ...batch, name: name };
          }
          return batch;
        });
        setBatches(updatedBatches);
        SuccessNotification("Batch name edited!!");
      })
      .catch((e) => {
        console.log(e);
        setIsLoading(false);
      });
  };

  const editBatch = (batchId: string) => {
    const batch = batches.filter((b) => b.id === batchId);
    setBatchName(batch[0].name);
    setSelectedBatch(batch[0]);
    setSelectedSubjects(batch[0].subjects.map((s) => s.name));
    setSelectedOptionalSubjects(batch[0].optionalSubjects.map((s) => s.name));
  };

  const filteredOptionalSubjects = subjectOptions.filter(
    (sub) => !selectedSubjects.includes(sub.value),
  );

  return (
    <>
      <Notifications />
      <LoadingOverlay visible={isLoading} />

      {/* Students Page View */}
      {openStudentsPage && (
        <Stack w={"100%"} mih={"100%"} py={10}>
          <Flex w={isMd ? "95%" : "92%"} mx={"auto"}>
            <Button
              variant="subtle"
              color="dark"
              px={0}
              onClick={() => setOpenStudentsPage(false)}
            >
              ← Back to Dashboard
            </Button>
          </Flex>
          <InstituteStudentsPage instituteId={institute?._id ?? ""} />
        </Stack>
      )}

      {/* Main Dashboard View */}
      {!openStudentsPage && (batchId === null || openEditCourseFee) && (
        <Stack w={"100%"} mih={"100%"} py={20}>
          {/* ── Top Header: Title + Search + Notifications + Profile ── */}
          <Flex
            w={isMd ? "95%" : "92%"}
            mx={"auto"}
            align={isMd ? "flex-start" : "center"}
            justify="space-between"
            direction={isMd ? "column" : "row"}
            gap={16}
            mb={4}
          >
            <Stack gap={2}>
              <Text fz={26} fw={700} c="#1B2559" style={{ fontFamily: "sans-serif" }}>
                All Batches
              </Text>
              <Text fz={13} c="#8B96AD">
                Manage all your classes and batches
              </Text>
            </Stack>

            <Flex align="center" gap={14} wrap="wrap">
              {showCreateFranchiseButton && (
                <Button
                  size="sm"
                  radius="md"
                  variant="filled"
                  color="indigo"
                  onClick={props.onOpenFranchise}
                >
                  + Create Franchise Institute
                </Button>
              )}
              <Box style={{ position: "relative", cursor: "pointer" }}>
                <Flex
                  align="center"
                  justify="center"
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: "12px",
                    background: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    boxShadow: "0px 2px 8px rgba(15,23,42,0.05)",
                  }}
                >
                  <Bell size={18} color="#5B6B8C" />
                </Flex>
                {noticeCount > 0 && (
                  <Flex
                    align="center"
                    justify="center"
                    style={{
                      position: "absolute",
                      top: -4,
                      right: -4,
                      minWidth: 18,
                      height: 18,
                      borderRadius: "50%",
                      background: "#EF4444",
                      color: "white",
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "0 4px",
                      border: "2px solid white",
                    }}
                  >
                    {noticeCount > 9 ? "9+" : noticeCount}
                  </Flex>
                )}
              </Box>

              <Flex
                align="center"
                gap={10}
                py={6}
                px={12}
                style={{
                  borderRadius: "12px",
                  border: "1px solid #E2E8F0",
                  boxShadow: "0px 2px 8px rgba(15,23,42,0.05)",
                  background: "#FFFFFF",
                }}
              >
                <Flex
                  align="center"
                  justify="center"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: "#EAF1FF",
                    color: "#2F6FED",
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {(adminDetails?.name || "A").charAt(0).toUpperCase()}
                </Flex>
                <Stack gap={0}>
                  <Text fz={13} fw={700} c="#1B2559" style={{ lineHeight: 1.1 }}>
                    {adminDetails?.name || "Admin"}
                  </Text>
                  <Text fz={11} c="#8B96AD" style={{ lineHeight: 1.1 }}>
                    {adminDetails?.role || "Admin"}
                  </Text>
                </Stack>
              </Flex>
            </Flex>
          </Flex>

          {props.isShowTopCard !== false && (
            <InstituteDetailsCards instituteId={institute?._id || ""} />
          )}
          <InstituteProfile
            instituteId={institute?._id ?? ""}
            users={[].map((user: any) => ({
              id: user?._id || "",
              name: user?.name || "",
              role: user?.role || "",
            }))}
            userType={userType}
            canCreateFranchise={showCreateFranchiseButton}
            onCreateFranchise={props.onOpenFranchise}
            onreloadData={() => {
              getAccountByToken();
            }}
          />

          {/* ── Students Database Card (Neat & Animated Redesign) ── */}
          <Card
            w={isMd ? "95%" : "92%"}
            mx={"auto"}
            radius={16}
            p={{ base: 20, sm: 24 }}
            style={{
              position: "relative",
              overflow: "hidden",
              backgroundColor: "#FFFFFF",
              border: "1px solid #E2E8F0",
              boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.04)",
              transition: "all 0.3s ease",
              cursor: "pointer",
                            "&:hover": {
                transform: "translateY(-4px)",
                borderColor: "#2F6FED",
                boxShadow: "0px 12px 28px rgba(47,111,237,0.12)",
                "& .db-icon-box": {
                  transform: "scale(1.06) rotate(3deg)",
                  backgroundColor: "#EAF1FF",
                  borderColor: "#A0B7FF",
                },
              },
            }}
            onClick={() => setOpenStudentsPage(true)}
          >
            {/* Subtle light background accent dot */}
            <div
              style={{
                position: "absolute",
                top: "-40px",
                right: "-40px",
                width: "160px",
                height: "160px",
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(47,111,237,0.08) 0%, rgba(255,255,255,0) 70%)",
                pointerEvents: "none",
              }}
            />

            <Flex
              align="center"
              justify="space-between"
              direction={{ base: "column", sm: "row" }}
              gap="md"
              style={{ position: "relative", zIndex: 1 }}
            >
              {/* Left Side Info */}
              <Stack
                gap={10}
                align={isMd ? "center" : "flex-start"}
                style={{ textAlign: isMd ? "center" : "left" }}
              >
                {/* Micro Tag */}
                <Flex
                  align="center"
                  gap={6}
                  style={{
                    background: "#EAF1FF",
                    padding: "4px 12px",
                    borderRadius: "20px",
                    border: "1px solid #C7D7FF",
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      backgroundColor: "#2F6FED",
                    }}
                  />
                  <Text
                    fz={11}
                    fw={700}
                    c="#2F6FED"
                    style={{
                      letterSpacing: "0.5px",
                      textTransform: "uppercase",
                    }}
                  >
                    Directory Access
                  </Text>
                </Flex>

                <Stack gap={2}>
                  <Text
                    fz={{ base: 20, sm: 22 }}
                    fw={700}
                    c="#0F172A"
                    style={{ fontFamily: "sans-serif" }}
                  >
                    Database of All Students
                  </Text>
                  <Text fz={{ base: 13, sm: 14 }} c="#64748B">
                    View and manage complete profiles of enrolled students.
                  </Text>
                </Stack>

                <Button
                  mt={6}
                  size="md"
                  radius="xl"
                  variant="light"
                  color="blue"
                  fw={600}
                  px={22}
                  style={{
                    transition: "all 0.2s ease",
                  }}
                >
                  Open Database →
                </Button>
              </Stack>

              {/* Right Side Database Icon with Hover Animation */}
              {!isMd && (
                <Flex
                  className="db-icon-box"
                  align="center"
                  justify="center"
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 20,
                    background: "#EAF1FF",
                    border: "1px solid #C7D7FF",
                    flexShrink: 0,
                    transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                >
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 3C7.58172 3 4 4.34315 4 6C4 7.65685 7.58172 9 12 9C16.4183 9 20 7.65685 20 6C20 4.34315 16.4183 3 12 3Z"
                      fill="#2F6FED"
                      fillOpacity="0.8"
                    />
                    <path
                      d="M4 6V11C4 12.6569 7.58172 14 12 14C16.4183 14 20 12.6569 20 11V6"
                      stroke="#2F6FED"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M4 11V16C4 17.6569 7.58172 19 12 19C16.4183 19 20 17.6569 20 16V11"
                      stroke="#2F6FED"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <circle cx="17" cy="11" r="1" fill="#10B981" />
                    <circle cx="17" cy="16" r="1" fill="#10B981" />
                  </svg>
                </Flex>
              )}
            </Flex>
          </Card>

          {/* ── Batches Section ── */}
          <Flex
            align={"center"}
            justify={"space-between"}
            w={isMd ? "95%" : "92%"}
            mx={"auto"}
            wrap="wrap"
            gap={12}
          >
            <Text
              fz={18}
              fw={700}
              c={"#1B1212"}
              style={{ fontFamily: "sans-serif" }}
            >
              Batches
            </Text>
            <TextInput
              value={batchSearch}
              onChange={(e) => setBatchSearch(e.currentTarget.value)}
              placeholder="Search batches..."
              leftSection={<Search size={16} color="#8B96AD" />}
              radius={12}
              w={isMd ? "100%" : 260}
              styles={{
                input: {
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  boxShadow: "0px 2px 8px rgba(15,23,42,0.05)",
                  height: 42,
                },
              }}
            />
            {isMd && (
              <Button
                onClick={() => setOpenAddBatchModal(true)}
                w={"12rem"}
                size="lg"
                variant="default"
                fw={700}
                style={{
                  fontSize: "16px",
                  borderRadius: "24px",
                  borderColor: "#808080",
                  borderWidth: "1px",
                  fontFamily: "Roboto",
                }}
              >
                + Add Batch
              </Button>
            )}
          </Flex>

          <SimpleGrid
            cols={isMd ? 1 : isLg ? 2 : 4}
            w={isMd ? "95%" : "92%"}
            mx={"auto"}
            spacing={24}
            verticalSpacing={24}
            mb={isMd ? 100 : 0}
          >
            <InstituteBatchesSection
              batches={batches
                .filter((batch: any) =>
                  (batch?.name || "")
                    .toLowerCase()
                    .includes(batchSearch.trim().toLowerCase()),
                )
                .map((batch: any) => ({
                  id: batch?.id || "",
                  name: batch?.name || "",
                  subjects: batch?.subjects || [],
                  noOfTeachers: batch?.noOfTeachers || 0,
                  noOfStudents: batch?.noOfStudents || 0,
                  studentInitials: batch?.studentInitials || [],
                  teacherInitials: batch?.teacherInitials || [],
                }))}
              allBatches={batches.map((batch: any) => ({
                id: batch?.id || "",
                name: batch?.name || "",
              }))}
              showAddBatch={true}
              userType={2}
              setDeleteBatchId={(val: string) => {
                setDeleteBatchId(val);
                setBatchDeleteWarning(true);
              }}
              setDeleteModal={(val) => {}}
              onEditBatchName={(id: string, val: string) => {
                updateTheBatchName(id, val);
              }}
              onbatchCardClick={(val) => {
                setBatchId(val.id);
                setSelectedBatch(val);
              }}
              onEditCourseFees={(val: any) => {
                setBatchId(val._id);
                setOpenEditCourseFee(true);
              }}
              onAddBatchButtonClick={() => {
                setOpenAddBatchModal(true);
              }}
              onEditBatchButtonClick={(bId: string) => {
                const target = batches.find((b: any) => b.id === bId);
                if (target) {
                  setBatchForSubjectEdit({ id: target.id, name: target.name });
                  setOpenEditBatchSubjectsModal(true);
                }
              }}
            />
          </SimpleGrid>

          <Flex w={"100%"} align="center" justify={"center"}>
            <NoticeBoard userType={userType} onNoticesChange={setNoticeCount} />
          </Flex>
        </Stack>
      )}

      {/* Inside Batch View */}
      {!openStudentsPage && batchId != null && !openEditCourseFee && (
        <Stack
          w={"100%"}
          h={"100%"}
          bg={"transparent"}
        >
          <InstituteInsideBatch
            userType={UserType.OTHERS}
            batchId={batchId}
            batchName={selectedBatch?.name!!}
            instituteId={institute?._id!!}
            onClickBack={() => {
              getAllInstituteBatches();
              setBatchId(null);
            }}
            fromInstituteTeacherSection={false}
            subjects={selectedBatch?.subjects}
          />
        </Stack>
      )}

      {/* Add / Edit Batch Modal */}
      <Modal
        opened={openAddBatchModal}
        onClose={() => setOpenAddBatchModal(false)}
        title="Add Batch"
        centered
      >
        <Stack>
          <TextInput
            label="Enter batch name"
            placeholder="Enter the batch name"
            value={batchName}
            onChange={(e) => setBatchName(e.target.value)}
            required
          />
          <MultiSelect
            label="Select subjects"
            placeholder="pic subjects"
            value={selectedSubjects}
            data={subjectOptions}
            onChange={onSelectSubjects}
            searchable
            rightSection={<IconCaretDownFilled style={{ cursor: "pointer" }} />}
            required
              renderOption={({ option }) => {
    const subject = subjectOptions.find(
      (sub) => sub.value === option.value
    );

    return (
      <Flex justify="space-between" align="center" w="100%">
        <Text size="sm">{option.label}</Text>

        <Text
          size="xs"
          c={subject?.type === "scholastic" ? "blue" : "grape"}
          tt="capitalize"
        >
          {subject?.type === "co-scholastic"
            ? "Co-Scholastic"
            : subject?.type || ""}
        </Text>
      </Flex>
    );
  }}
          />
          <MultiSelect
            label="Select optional subjects"
            placeholder="pic optional subjects"
            data={filteredOptionalSubjects}
            value={selectedOptionalSubjects}
            onChange={(subjects: string[]) =>
              setSelectedOptionalSubjects(subjects)
            }
            rightSection={<IconCaretDownFilled style={{ cursor: "pointer" }} />}
            searchable
              renderOption={({ option }) => {
    const subject = subjectOptions.find(
      (sub) => sub.value === option.value
    );

    return (
      <Flex justify="space-between" align="center" w="100%">
        <Text size="sm">{option.label}</Text>

        <Text
          size="xs"
          c={subject?.type === "scholastic" ? "blue" : "grape"}
          tt="capitalize"
        >
          {subject?.type === "co-scholastic"
            ? "Co-Scholastic"
            : subject?.type || ""}
        </Text>
      </Flex>
    );
  }}
          />
        </Stack>
        <Flex w={"100%"} ml={"auto"} p={20}>
          <Button
            variant="outline"
            style={{ fontFamily: "Roboto" }}
            onClick={createBatch}
          >
            Submit
          </Button>
        </Flex>
      </Modal>

      {/* Edit Course Fee Modal */}
      {openEditCourseFee && (
        <EditCourseFeeModal
          isCourseFeesEdit={openEditCourseFee}
          isEditing={false}
          batchId={batchId!!}
          setisCourseFeesEdit={(val: null) => {
            setBatchId(null);
            setOpenEditCourseFee(false);
          }}
        />
      )}

      {/* Delete Batch Warning Modal */}
      <Modal
        centered
        title="Warning"
        style={{ fontFamily: "sans-serif" }}
        opened={batchDeleteWarning}
        onClose={() => setBatchDeleteWarning(false)}
      >
        <Text>Are you sure?. you want to delete the batch</Text>
        <Flex w={"100%"} align={"center"} justify={"end"} gap={10}>
          <Button
            variant="outline"
            onClick={() => setBatchDeleteWarning(false)}
          >
            Cancel
          </Button>
          <Button variant="filled" bg={"red"} onClick={deleteTheBatch}>
            Yes
          </Button>
        </Flex>
      </Modal>

      {/* Edit Batch Subjects Modal */}
      {openEditBatchSubjectsModal && batchForSubjectEdit && (
        <EditBatchSubjectsModal
          isOpen={openEditBatchSubjectsModal}
          onClose={() => {
            setOpenEditBatchSubjectsModal(false);
            setBatchForSubjectEdit(null);
          }}
          batchId={batchForSubjectEdit.id}
          batchName={batchForSubjectEdit.name}
          onSuccess={() => {
            if (institute?._id) {
              getAllInstituteBatches();
            }
          }}
        />
      )}
    </>
  );
};