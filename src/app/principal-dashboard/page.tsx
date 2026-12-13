"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AppShell,
  Badge,
  Box,
  Burger,
  Button,
  Card,
  Divider,
  Flex,
  Group,
  LoadingOverlay,
  Modal,
  PasswordInput,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
} from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import { Notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import {
  IconBook,
  IconCalendarCheck,
  IconChalkboard,
  IconChartBar,
  IconCheck,
  IconClipboardList,
  IconLayoutDashboard,
  IconLogout,
  IconNotebook,
  IconSearch,
  IconUserCircle,
  IconUsers,
} from "@tabler/icons-react";
import { GetAccountByToken } from "@/axios/institute/instituteSlice";
import { LogOut, SaveUserToken } from "@/axios/LocalStorageUtility";
import {
  ApprovePrincipalResult,
  GetPrincipalAcademicReports,
  GetPrincipalAttendance,
  GetPrincipalDiaries,
  GetPrincipalExams,
  GetPrincipalOverview,
  GetPrincipalResults,
  GetPrincipalStudents,
  GetPrincipalTeachers,
  UpdatePrincipalAttendance,
} from "@/axios/principal/principalApi";
import {
  GetMyAdminProfile,
  UpdateMyAdminProfile,
} from "@/axios/admin/adminManagementApi";
import {
  ErrorNotification,
  SuccessNotification,
} from "@/app/helperFunction/Notification";

type PrincipalTab =
  | "overview"
  | "students"
  | "teachers"
  | "attendance"
  | "exams"
  | "diary"
  | "reports"
  | "profile";

export default function PrincipalDashboardPage() {
  const router = useRouter();
  const isMd = useMediaQuery("(max-width: 968px)");
  const [opened, { toggle, close }] = useDisclosure();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<PrincipalTab>("overview");

  const [caller, setCaller] = useState<{
    _id: string;
    name: string;
    email: string;
    phone?: string;
    role: string;
    permissions: string[];
  } | null>(null);
  const [institute, setInstitute] = useState<any>(null);

  // Module states
  const [overview, setOverview] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [studentBatchFilter, setStudentBatchFilter] = useState<string>("ALL");
  const [studentSearch, setStudentSearch] = useState<string>("");
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  const [teachers, setTeachers] = useState<any[]>([]);
  const [attendanceData, setAttendanceData] = useState<any>(null);
  const [attBatchFilter, setAttBatchFilter] = useState<string>("ALL");
  const [attDate, setAttDate] = useState<string>(
    new Date().toISOString().split("T")[0],
  );

  const [examsData, setExamsData] = useState<any>(null);
  const [resultsData, setResultsData] = useState<any[]>([]);
  const [resultBatchFilter, setResultBatchFilter] = useState<string>("ALL");
  const [selectedMarksheet, setSelectedMarksheet] = useState<any>(null);

  const [diaries, setDiaries] = useState<any[]>([]);
  const [diaryBatchFilter, setDiaryBatchFilter] = useState<string>("ALL");
  const [reports, setReports] = useState<any[]>([]);

  // Own profile form
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const hasPermission = (perm: string) => {
    if (!caller) return false;
    if (caller.role !== "PRINCIPAL") return true;
    return caller.permissions.includes(perm);
  };

  useEffect(() => {
    GetAccountByToken()
      .then(async (res: any) => {
        const { data } = res || {};
        if (!data) {
          router.replace("/auth");
          return;
        }
        if (data.role !== "PRINCIPAL") {
          if (data.institute?._id) {
            router.replace(
              `/institute/${data.institute._id}/${encodeURIComponent(data.institute.name || "dashboard")}`,
            );
          } else {
            router.replace("/auth");
          }
          return;
        }

        const ov = await GetPrincipalOverview();
        setCaller(ov.caller);
        setInstitute(ov.institute);
        setOverview(ov);
        setCheckingAuth(false);
      })
      .catch(() => {
        router.replace("/auth");
      });
  }, []);

  useEffect(() => {
    if (checkingAuth || !caller) return;

    const loadTab = async () => {
      setLoading(true);
      try {
        if (activeTab === "overview") {
          const ov = await GetPrincipalOverview();
          setOverview(ov);
          setCaller(ov.caller);
        } else if (activeTab === "students" && hasPermission("VIEW_STUDENTS")) {
          const res = await GetPrincipalStudents({
            batchId: studentBatchFilter,
            search: studentSearch,
          });
          setStudents(res.students || []);
          setBatches(res.batches || []);
        } else if (activeTab === "teachers" && hasPermission("VIEW_TEACHERS")) {
          const res = await GetPrincipalTeachers();
          setTeachers(res.teachers || []);
          setBatches(res.batches || []);
        } else if (
          activeTab === "attendance" &&
          hasPermission("VIEW_ATTENDANCE")
        ) {
          const res = await GetPrincipalAttendance({
            batchId: attBatchFilter,
            date: attDate,
          });
          setAttendanceData(res);
          setBatches(res.batches || []);
        } else if (activeTab === "exams") {
          if (hasPermission("VIEW_EXAMS")) {
            const exRes = await GetPrincipalExams();
            setExamsData(exRes);
          }
          if (hasPermission("VIEW_RESULTS")) {
            const resData = await GetPrincipalResults(resultBatchFilter);
            setResultsData(resData.marksheets || []);
            setBatches(resData.batches || []);
          }
        } else if (activeTab === "diary" && hasPermission("VIEW_DIARY")) {
          const res = await GetPrincipalDiaries(diaryBatchFilter);
          setDiaries(res.diaries || []);
          setBatches(res.batches || []);
        } else if (
          activeTab === "reports" &&
          hasPermission("VIEW_ACADEMIC_REPORTS")
        ) {
          const res = await GetPrincipalAcademicReports();
          setReports(res.classPerformance || []);
        } else if (activeTab === "profile") {
          const res = await GetMyAdminProfile();
          if (res?.account) {
            setProfileForm({
              name: res.account.name || "",
              email: res.account.email || "",
              phone: res.account.phone || "",
              newPassword: "",
              confirmPassword: "",
            });
          }
        }
      } catch (err: any) {
        ErrorNotification(
          err?.response?.data?.message || "Unable to load module data.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadTab();
  }, [
    checkingAuth,
    activeTab,
    studentBatchFilter,
    attBatchFilter,
    attDate,
    resultBatchFilter,
    diaryBatchFilter,
  ]);

  const navItems = useMemo(
    () =>
      [
        {
          id: "overview" as PrincipalTab,
          label: "Academic Overview",
          icon: <IconLayoutDashboard size={20} />,
          visible: true,
        },
        {
          id: "students" as PrincipalTab,
          label: "Students",
          icon: <IconUsers size={20} />,
          visible: hasPermission("VIEW_STUDENTS"),
        },
        {
          id: "teachers" as PrincipalTab,
          label: "Teachers",
          icon: <IconChalkboard size={20} />,
          visible: hasPermission("VIEW_TEACHERS"),
        },
        {
          id: "attendance" as PrincipalTab,
          label: "Attendance",
          icon: <IconCalendarCheck size={20} />,
          visible: hasPermission("VIEW_ATTENDANCE"),
        },
        {
          id: "exams" as PrincipalTab,
          label: "Exams & Results",
          icon: <IconClipboardList size={20} />,
          visible: hasPermission("VIEW_EXAMS") || hasPermission("VIEW_RESULTS"),
        },
        {
          id: "diary" as PrincipalTab,
          label: "Daily Diary",
          icon: <IconNotebook size={20} />,
          visible: hasPermission("VIEW_DIARY"),
        },
        {
          id: "reports" as PrincipalTab,
          label: "Academic Reports",
          icon: <IconChartBar size={20} />,
          visible: hasPermission("VIEW_ACADEMIC_REPORTS"),
        },
        {
          id: "profile" as PrincipalTab,
          label: "My Profile",
          icon: <IconUserCircle size={20} />,
          visible: true,
        },
      ].filter((item) => item.visible),
    [caller],
  );

  const handleSaveOwnProfile = async () => {
    if (savingProfile) return;
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      ErrorNotification("Name and email are required.");
      return;
    }
    if (profileForm.newPassword || profileForm.confirmPassword) {
      if (profileForm.newPassword.length < 6) {
        ErrorNotification("Password must be at least 6 characters.");
        return;
      }
      if (profileForm.newPassword !== profileForm.confirmPassword) {
        ErrorNotification("Passwords do not match.");
        return;
      }
    }
    setSavingProfile(true);
    try {
      const res = await UpdateMyAdminProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim().toLowerCase(),
        phone: profileForm.phone.trim(),
        ...(profileForm.newPassword
          ? { newPassword: profileForm.newPassword }
          : {}),
      });
      if (res?.token) SaveUserToken(res.token);
      if (res?.account && caller) {
        setCaller({ ...caller, name: res.account.name, email: res.account.email });
      }
      setProfileForm((p) => ({ ...p, newPassword: "", confirmPassword: "" }));
      SuccessNotification("Profile updated successfully!");
    } catch (err: any) {
      ErrorNotification(
        err?.response?.data?.message || "Failed to update profile.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  if (checkingAuth) {
    return (
      <Box mih="100vh" style={{ position: "relative" }}>
        <LoadingOverlay visible />
      </Box>
    );
  }

  return (
    <AppShell
      header={{ height: isMd ? 60 : 0 }}
      navbar={{
        width: 260,
        breakpoint: "sm",
        collapsed: { mobile: !opened },
      }}
      padding={0}
      style={{ minHeight: "100vh" }}
    >
      <Notifications />
      <AppShell.Header
        style={{
          display: isMd ? "flex" : "none",
          alignItems: "center",
          padding: "0 16px",
          justifyContent: "space-between",
        }}
      >
        <Group>
          <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
          <Text fw={700} fz="1.1rem" c="#1B2559">
            Principal Portal
          </Text>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar
        p={0}
        style={{
          borderRight: "1px solid #EEF2F7",
          zIndex: 1000,
          overflow: "hidden",
        }}
      >
        <Box
          style={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            background: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          {/* Brand Header */}
          <Box p="md" style={{ flexShrink: 0, borderBottom: "1px solid #EDF1F7" }}>
            <Flex align="center" gap={10}>
              <img
                src="/logo1.png"
                alt="ShikshaPay"
                style={{ width: 36, height: 36 }}
              />
              <Box>
                <Text fw={700} fz="1rem" c="#1B2559" lh={1.1}>
                  ShikshaPay
                </Text>
                <Badge size="xs" color="teal" variant="light" mt={2}>
                  PRINCIPAL PORTAL
                </Badge>
              </Box>
            </Flex>
            {institute?.name && (
              <Text fz={12} c="#64748B" mt={8} lineClamp={1}>
                {institute.name}
              </Text>
            )}
          </Box>

          {/* Scrollable Nav */}
          <Box
            p="sm"
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            <Stack gap={6}>
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <Flex
                    key={item.id}
                    align="center"
                    gap={12}
                    p="10px 12px"
                    style={{
                      cursor: "pointer",
                      borderRadius: "12px",
                      background: isActive ? "#EEF3FF" : "transparent",
                      border: isActive
                        ? "1px solid #DCE7FF"
                        : "1px solid transparent",
                      color: isActive ? "#1D4ED8" : "#33415C",
                      fontWeight: isActive ? 700 : 500,
                    }}
                    onClick={() => {
                      setActiveTab(item.id);
                      close();
                    }}
                  >
                    {item.icon}
                    <Text fz={14} fw={isActive ? 700 : 500}>
                      {item.label}
                    </Text>
                  </Flex>
                );
              })}
            </Stack>
          </Box>

          {/* Sticky Footer with Logout */}
          <Box
            p="sm"
            style={{
              flexShrink: 0,
              borderTop: "1px solid #EDF1F7",
              background: "#FFFFFF",
            }}
          >
            <Flex
              align="center"
              gap={12}
              p="10px 12px"
              style={{
                cursor: "pointer",
                borderRadius: "10px",
                color: "#E11D48",
              }}
              onClick={() => {
                LogOut();
                localStorage.removeItem("userType");
                SuccessNotification("Logged out");
                router.push("/");
              }}
            >
              <IconLogout size={20} />
              <Text fz={14} fw={600}>
                Logout
              </Text>
            </Flex>
          </Box>
        </Box>
      </AppShell.Navbar>

      <AppShell.Main bg="#F7F9FC">
        <Box p="lg" style={{ position: "relative", minHeight: "100vh" }}>
          <LoadingOverlay visible={loading} />

          {/* Top Bar */}
          <Flex justify="space-between" align="center" mb="lg" wrap="wrap" gap={12}>
            <Box>
              <Text fz={24} fw={700} c="#1B2559">
                {navItems.find((n) => n.id === activeTab)?.label || "Dashboard"}
              </Text>
              <Text fz={13} c="#64748B">
                {institute?.name} • Academic Management Workspace
              </Text>
            </Box>
            <Badge color="teal" size="lg" variant="light">
              Principal: {caller?.name}
            </Badge>
          </Flex>

          {/* TAB 1: ACADEMIC OVERVIEW */}
          {activeTab === "overview" && overview && (
            <Stack gap="lg">
              <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
                <Card radius="16px" p="md" withBorder>
                  <Text fz={12} c="#64748B" fw={600}>
                    TOTAL STUDENTS
                  </Text>
                  <Text fz={28} fw={800} c="#1B2559">
                    {overview.summary?.totalStudents ?? 0}
                  </Text>
                </Card>
                <Card radius="16px" p="md" withBorder>
                  <Text fz={12} c="#64748B" fw={600}>
                    TOTAL TEACHERS
                  </Text>
                  <Text fz={28} fw={800} c="#2F6FED">
                    {overview.summary?.totalTeachers ?? 0}
                  </Text>
                </Card>
                <Card radius="16px" p="md" withBorder>
                  <Text fz={12} c="#64748B" fw={600}>
                    TODAY PRESENT / ABSENT
                  </Text>
                  <Text fz={24} fw={800} c="#16A34A">
                    {overview.summary?.todayPresentCount ?? 0}{" "}
                    <Text span c="#DC2626" fz={18}>
                      / {overview.summary?.todayAbsentCount ?? 0}
                    </Text>
                  </Text>
                </Card>
                <Card radius="16px" p="md" withBorder>
                  <Text fz={12} c="#64748B" fw={600}>
                    PASS RATE ({overview.summary?.totalMarksheets ?? 0} Results)
                  </Text>
                  <Text fz={28} fw={800} c="#0D9488">
                    {overview.summary?.overallPassRate ?? 0}%
                  </Text>
                </Card>
              </SimpleGrid>

              <Card radius="16px" p="md" withBorder>
                <Text fw={700} fz={16} c="#1B2559" mb="md">
                  Class-Wise Strength & Academic Performance
                </Text>
                <Box style={{ overflowX: "auto" }}>
                  <Table verticalSpacing="sm" miw={640}>
                    <Table.Thead bg="#F7F9FC">
                      <Table.Tr>
                        <Table.Th>Class / Section</Table.Th>
                        <Table.Th>Students</Table.Th>
                        <Table.Th>Teachers</Table.Th>
                        <Table.Th>Subjects</Table.Th>
                        <Table.Th>Today Present</Table.Th>
                        <Table.Th>Today Absent</Table.Th>
                        <Table.Th>Avg Marks %</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {(overview.classes || []).map((c: any) => (
                        <Table.Tr key={c._id}>
                          <Table.Td fw={600}>{c.name}</Table.Td>
                          <Table.Td>{c.studentCount}</Table.Td>
                          <Table.Td>{c.teacherCount}</Table.Td>
                          <Table.Td>{c.subjectCount}</Table.Td>
                          <Table.Td c="green">{c.todayPresent}</Table.Td>
                          <Table.Td c="red">{c.todayAbsent}</Table.Td>
                          <Table.Td>{c.averagePercentage}%</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Box>
              </Card>
            </Stack>
          )}

          {/* TAB 2: STUDENTS */}
          {activeTab === "students" && (
            <Card radius="16px" p="md" withBorder>
              <Flex gap="md" mb="md" wrap="wrap" align="flex-end">
                <TextInput
                  label="Search Student"
                  placeholder="Name, roll no, enrollment..."
                  leftSection={<IconSearch size={16} />}
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.currentTarget.value)}
                  style={{ flex: "1 1 240px" }}
                />
                <Select
                  label="Filter by Class"
                  value={studentBatchFilter}
                  onChange={(v) => setStudentBatchFilter(v || "ALL")}
                  data={[
                    { value: "ALL", label: "All Classes" },
                    ...batches.map((b: any) => ({
                      value: b._id,
                      label: b.name,
                    })),
                  ]}
                  w={200}
                />
                <Button
                  onClick={() =>
                    GetPrincipalStudents({
                      batchId: studentBatchFilter,
                      search: studentSearch,
                    }).then((res) => setStudents(res.students || []))
                  }
                >
                  Search
                </Button>
              </Flex>
              <Box style={{ overflowX: "auto" }}>
                <Table verticalSpacing="sm" miw={680}>
                  <Table.Thead bg="#F7F9FC">
                    <Table.Tr>
                      <Table.Th>Name</Table.Th>
                      <Table.Th>Roll No</Table.Th>
                      <Table.Th>Enrollment</Table.Th>
                      <Table.Th>Classes</Table.Th>
                      <Table.Th>Parent Name</Table.Th>
                      <Table.Th>Contact</Table.Th>
                      <Table.Th>Profile</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {students.map((st) => (
                      <Table.Tr key={st._id}>
                        <Table.Td fw={600}>{st.name}</Table.Td>
                        <Table.Td>{st.rollNumber || "—"}</Table.Td>
                        <Table.Td>{st.enrollmentNo || st.admissionNumber || "—"}</Table.Td>
                        <Table.Td>
                          {(st.classNames || []).join(", ") || "—"}
                        </Table.Td>
                        <Table.Td>{st.parentName || "—"}</Table.Td>
                        <Table.Td>
                          {st.parentNumber || st.phoneNumber?.[0] || "—"}
                        </Table.Td>
                        <Table.Td>
                          <Button
                            size="xs"
                            variant="light"
                            onClick={() => setSelectedStudent(st)}
                          >
                            View
                          </Button>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Box>
            </Card>
          )}

          {/* TAB 3: TEACHERS (READ-ONLY ACADEMIC VIEW) */}
          {activeTab === "teachers" && (
            <Card radius="16px" p="md" withBorder>
              <Box style={{ overflowX: "auto" }}>
                <Table verticalSpacing="sm" miw={640}>
                  <Table.Thead bg="#F7F9FC">
                    <Table.Tr>
                      <Table.Th>Teacher Name</Table.Th>
                      <Table.Th>Email</Table.Th>
                      <Table.Th>Phone</Table.Th>
                      <Table.Th>Assigned Classes</Table.Th>
                      <Table.Th>Subjects</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {teachers.map((t) => (
                      <Table.Tr key={t._id}>
                        <Table.Td fw={600}>{t.name}</Table.Td>
                        <Table.Td>{t.email || "—"}</Table.Td>
                        <Table.Td>
                          {Array.isArray(t.phoneNumber)
                            ? t.phoneNumber[0] || "—"
                            : t.phoneNumber || "—"}
                        </Table.Td>
                        <Table.Td>
                          {(t.batchNames || []).join(", ") || "—"}
                        </Table.Td>
                        <Table.Td>
                          <Flex gap={4} wrap="wrap">
                            {(t.subjects || []).map((s: any) => (
                              <Badge key={s._id} size="xs" variant="light">
                                {s.name}
                              </Badge>
                            ))}
                          </Flex>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Box>
            </Card>
          )}

          {/* TAB 4: ATTENDANCE */}
          {activeTab === "attendance" && attendanceData && (
            <Stack gap="md">
              <Card radius="16px" p="md" withBorder>
                <Flex gap="md" wrap="wrap" mb="md">
                  <Select
                    label="Class"
                    value={attBatchFilter}
                    onChange={(v) => setAttBatchFilter(v || "ALL")}
                    data={[
                      { value: "ALL", label: "All Classes" },
                      ...batches.map((b: any) => ({
                        value: b._id,
                        label: b.name,
                      })),
                    ]}
                    w={200}
                  />
                  <TextInput
                    label="Date"
                    type="date"
                    value={attDate}
                    onChange={(e) => setAttDate(e.currentTarget.value)}
                    w={180}
                  />
                </Flex>

                <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm" mb="md">
                  <Card withBorder p="sm">
                    <Text fz={11} c="dimmed">
                      MONTH PRESENT
                    </Text>
                    <Text fz={20} fw={700} c="green">
                      {attendanceData.monthlySummary?.present ?? 0}
                    </Text>
                  </Card>
                  <Card withBorder p="sm">
                    <Text fz={11} c="dimmed">
                      MONTH ABSENT
                    </Text>
                    <Text fz={20} fw={700} c="red">
                      {attendanceData.monthlySummary?.absent ?? 0}
                    </Text>
                  </Card>
                  <Card withBorder p="sm">
                    <Text fz={11} c="dimmed">
                      MONTH LEAVE
                    </Text>
                    <Text fz={20} fw={700} c="orange">
                      {attendanceData.monthlySummary?.leave ?? 0}
                    </Text>
                  </Card>
                  <Card withBorder p="sm">
                    <Text fz={11} c="dimmed">
                      TOTAL RECORDS
                    </Text>
                    <Text fz={20} fw={700}>
                      {attendanceData.monthlySummary?.totalRecords ?? 0}
                    </Text>
                  </Card>
                </SimpleGrid>

                <Box style={{ overflowX: "auto" }}>
                  <Table verticalSpacing="sm" miw={600}>
                    <Table.Thead bg="#F7F9FC">
                      <Table.Tr>
                        <Table.Th>Student</Table.Th>
                        <Table.Th>Roll No</Table.Th>
                        <Table.Th>Class</Table.Th>
                        <Table.Th>Status</Table.Th>
                        {hasPermission("MANAGE_ATTENDANCE") && (
                          <Table.Th>Update</Table.Th>
                        )}
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {(attendanceData.dailyRecords || []).map((rec: any) => (
                        <Table.Tr key={rec._id}>
                          <Table.Td fw={600}>
                            {rec.studentId?.name || "Student"}
                          </Table.Td>
                          <Table.Td>
                            {rec.studentId?.rollNumber || "—"}
                          </Table.Td>
                          <Table.Td>{rec.batchName}</Table.Td>
                          <Table.Td>
                            <Badge
                              color={
                                rec.status === "PRESENT"
                                  ? "green"
                                  : rec.status === "ABSENT"
                                    ? "red"
                                    : "orange"
                              }
                            >
                              {rec.status}
                            </Badge>
                          </Table.Td>
                          {hasPermission("MANAGE_ATTENDANCE") && (
                            <Table.Td>
                              <Group gap={6}>
                                <Button
                                  size="xs"
                                  variant="light"
                                  color="green"
                                  onClick={async () => {
                                    await UpdatePrincipalAttendance(
                                      rec.batchId,
                                      {
                                        attendanceId: rec._id,
                                        status: "PRESENT",
                                      },
                                    );
                                    const refreshed =
                                      await GetPrincipalAttendance({
                                        batchId: attBatchFilter,
                                        date: attDate,
                                      });
                                    setAttendanceData(refreshed);
                                    SuccessNotification("Marked Present");
                                  }}
                                >
                                  Present
                                </Button>
                                <Button
                                  size="xs"
                                  variant="light"
                                  color="red"
                                  onClick={async () => {
                                    await UpdatePrincipalAttendance(
                                      rec.batchId,
                                      {
                                        attendanceId: rec._id,
                                        status: "ABSENT",
                                      },
                                    );
                                    const refreshed =
                                      await GetPrincipalAttendance({
                                        batchId: attBatchFilter,
                                        date: attDate,
                                      });
                                    setAttendanceData(refreshed);
                                    SuccessNotification("Marked Absent");
                                  }}
                                >
                                  Absent
                                </Button>
                              </Group>
                            </Table.Td>
                          )}
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Box>
              </Card>
            </Stack>
          )}

          {/* TAB 5: EXAMS & RESULTS */}
          {activeTab === "exams" && (
            <Stack gap="lg">
              {hasPermission("VIEW_EXAMS") && examsData && (
                <Card radius="16px" p="md" withBorder>
                  <Text fw={700} fz={16} mb="sm">
                    Online Tests & Examinations
                  </Text>
                  <Box style={{ overflowX: "auto" }}>
                    <Table verticalSpacing="sm" miw={580}>
                      <Table.Thead bg="#F7F9FC">
                        <Table.Tr>
                          <Table.Th>Exam / Test Name</Table.Th>
                          <Table.Th>Class</Table.Th>
                          <Table.Th>Subject</Table.Th>
                          <Table.Th>Completed Students</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {(examsData.onlineTests || []).map((t: any) => (
                          <Table.Tr key={t._id}>
                            <Table.Td fw={600}>{t.name}</Table.Td>
                            <Table.Td>{t.batchName}</Table.Td>
                            <Table.Td>{t.subjectName}</Table.Td>
                            <Table.Td>{t.completedCount}</Table.Td>
                          </Table.Tr>
                        ))}
                      </Table.Tbody>
                    </Table>
                  </Box>
                </Card>
              )}

              {hasPermission("VIEW_RESULTS") && (
                <Card radius="16px" p="md" withBorder>
                  <Flex justify="space-between" align="center" mb="sm" wrap="wrap" gap={8}>
                    <Text fw={700} fz={16}>
                      Marksheets & Results
                    </Text>
                    <Select
                      value={resultBatchFilter}
                      onChange={(v) => setResultBatchFilter(v || "ALL")}
                      data={[
                        { value: "ALL", label: "All Classes" },
                        ...batches.map((b: any) => ({
                          value: b._id,
                          label: b.name,
                        })),
                      ]}
                      w={200}
                    />
                  </Flex>
                  <Box style={{ overflowX: "auto" }}>
                    <Table verticalSpacing="sm" miw={680}>
                      <Table.Thead bg="#F7F9FC">
                        <Table.Tr>
                          <Table.Th>Student</Table.Th>
                          <Table.Th>Exam</Table.Th>
                          <Table.Th>Class</Table.Th>
                          <Table.Th>Total Marks</Table.Th>
                          <Table.Th>%</Table.Th>
                          <Table.Th>Result</Table.Th>
                          <Table.Th>Approval</Table.Th>
                          <Table.Th>Action</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {resultsData.map((m: any) => (
                          <Table.Tr key={m._id}>
                            <Table.Td fw={600}>
                              {m.student?.name || "—"}
                            </Table.Td>
                            <Table.Td>{m.name}</Table.Td>
                            <Table.Td>{m.batch?.name || "—"}</Table.Td>
                            <Table.Td>{m.totalMarks}</Table.Td>
                            <Table.Td>{m.percentage}%</Table.Td>
                            <Table.Td>
                              <Badge
                                color={
                                  String(m.status).toLowerCase() === "pass"
                                    ? "green"
                                    : "red"
                                }
                              >
                                {m.status}
                              </Badge>
                            </Table.Td>
                            <Table.Td>
                              <Badge
                                color={m.principalApproved ? "teal" : "gray"}
                                variant="light"
                              >
                                {m.principalApproved ? "Approved" : "Pending"}
                              </Badge>
                            </Table.Td>
                            <Table.Td>
                              <Group gap={6}>
                                <Button
                                  size="xs"
                                  variant="light"
                                  onClick={() => setSelectedMarksheet(m)}
                                >
                                  Marks
                                </Button>
                                {hasPermission("APPROVE_RESULTS") &&
                                  !m.principalApproved && (
                                    <Button
                                      size="xs"
                                      color="teal"
                                      leftSection={<IconCheck size={14} />}
                                      onClick={async () => {
                                        await ApprovePrincipalResult(m._id);
                                        const refreshed =
                                          await GetPrincipalResults(
                                            resultBatchFilter,
                                          );
                                        setResultsData(
                                          refreshed.marksheets || [],
                                        );
                                        SuccessNotification("Result approved");
                                      }}
                                    >
                                      Approve
                                    </Button>
                                  )}
                              </Group>
                            </Table.Td>
                          </Table.Tr>
                        ))}
                      </Table.Tbody>
                    </Table>
                  </Box>
                </Card>
              )}
            </Stack>
          )}

          {/* TAB 6: DAILY DIARY */}
          {activeTab === "diary" && (
            <Card radius="16px" p="md" withBorder>
              <Flex justify="space-between" align="center" mb="md" wrap="wrap" gap={8}>
                <Text fw={700} fz={16}>
                  Daily Diary Submissions
                </Text>
                <Select
                  value={diaryBatchFilter}
                  onChange={(v) => setDiaryBatchFilter(v || "ALL")}
                  data={[
                    { value: "ALL", label: "All Classes" },
                    ...batches.map((b: any) => ({
                      value: b._id,
                      label: b.name,
                    })),
                  ]}
                  w={200}
                />
              </Flex>
              <Stack gap="sm">
                {diaries.length === 0 ? (
                  <Text c="dimmed" ta="center" py="lg">
                    No diary entries found.
                  </Text>
                ) : (
                  diaries.map((d: any) => (
                    <Card key={d._id} withBorder radius="md" p="md">
                      <Flex justify="space-between" mb={6} wrap="wrap" gap={6}>
                        <Group gap="xs">
                          <Text fw={700}>{d.batch?.name || d.batch}</Text>
                          <Badge
                            color={
                              d.status === "SUBMITTED" ? "green" : "yellow"
                            }
                          >
                            {d.status || "SUBMITTED"}
                          </Badge>
                        </Group>
                        <Text fz={12} c="dimmed">
                          {new Date(d.date).toLocaleDateString("en-IN")} •{" "}
                          {d.classInchargeName || "Teacher"}
                        </Text>
                      </Flex>
                      {d.thoughtOfTheDay && (
                        <Text fz={12} c="blue" mb={6}>
                          Thought: {d.thoughtOfTheDay}
                        </Text>
                      )}
                      {Array.isArray(d.subjects) && d.subjects.length > 0 ? (
                        <Table verticalSpacing="xs">
                          <Table.Thead>
                            <Table.Tr>
                              <Table.Th>Subject</Table.Th>
                              <Table.Th>Classwork</Table.Th>
                              <Table.Th>Homework</Table.Th>
                            </Table.Tr>
                          </Table.Thead>
                          <Table.Tbody>
                            {d.subjects.map((sub: any, idx: number) => (
                              <Table.Tr key={idx}>
                                <Table.Td fw={600}>{sub.subjectName}</Table.Td>
                                <Table.Td>{sub.classWork || "—"}</Table.Td>
                                <Table.Td>{sub.homework || "—"}</Table.Td>
                              </Table.Tr>
                            ))}
                          </Table.Tbody>
                        </Table>
                      ) : (
                        <Text fz={13}>{d.description || d.title || "—"}</Text>
                      )}
                    </Card>
                  ))
                )}
              </Stack>
            </Card>
          )}

          {/* TAB 7: ACADEMIC REPORTS */}
          {activeTab === "reports" && (
            <Card radius="16px" p="md" withBorder>
              <Text fw={700} fz={16} mb="md">
                Class-Wise Academic Activity Report
              </Text>
              <Box style={{ overflowX: "auto" }}>
                <Table verticalSpacing="sm" miw={620}>
                  <Table.Thead bg="#F7F9FC">
                    <Table.Tr>
                      <Table.Th>Class</Table.Th>
                      <Table.Th>Students</Table.Th>
                      <Table.Th>Teachers</Table.Th>
                      <Table.Th>Attendance Rate</Table.Th>
                      <Table.Th>Avg Marks %</Table.Th>
                      <Table.Th>Diaries Submitted</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {reports.map((r: any) => (
                      <Table.Tr key={r.batchId}>
                        <Table.Td fw={600}>{r.className}</Table.Td>
                        <Table.Td>{r.studentStrength}</Table.Td>
                        <Table.Td>{r.teacherCount}</Table.Td>
                        <Table.Td>{r.attendanceRate}%</Table.Td>
                        <Table.Td>{r.averagePercentage}%</Table.Td>
                        <Table.Td>{r.submittedDiaries}</Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Box>
            </Card>
          )}

          {/* TAB 8: MY PROFILE */}
          {activeTab === "profile" && (
            <Card radius="16px" p="lg" maw={560} withBorder>
              <Stack gap="sm">
                <Text fw={700} fz={18} c="#1B2559">
                  My Principal Profile
                </Text>
                <TextInput
                  label="Full Name"
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      name: e.currentTarget.value,
                    }))
                  }
                  required
                />
                <TextInput
                  label="Email Address"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      email: e.currentTarget.value,
                    }))
                  }
                  required
                />
                <TextInput
                  label="Phone Number"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      phone: e.currentTarget.value,
                    }))
                  }
                />
                <Divider label="Update Password (Optional)" mt={6} />
                <PasswordInput
                  label="New Password"
                  placeholder="Leave blank to keep current password"
                  value={profileForm.newPassword}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      newPassword: e.currentTarget.value,
                    }))
                  }
                />
                <PasswordInput
                  label="Confirm New Password"
                  placeholder="Re-enter new password"
                  value={profileForm.confirmPassword}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      confirmPassword: e.currentTarget.value,
                    }))
                  }
                />
                <Button
                  mt="sm"
                  onClick={handleSaveOwnProfile}
                  loading={savingProfile}
                >
                  Save Profile
                </Button>
              </Stack>
            </Card>
          )}
        </Box>
      </AppShell.Main>

      {/* Student Profile Modal */}
      <Modal
        opened={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title="Student Academic Profile"
        centered
      >
        {selectedStudent && (
          <Stack gap="xs">
            <Text fw={700} fz={17}>
              {selectedStudent.name}
            </Text>
            <Divider />
            <Text fz={14}>
              <strong>Roll No:</strong> {selectedStudent.rollNumber || "—"}
            </Text>
            <Text fz={14}>
              <strong>Enrollment / Admission No:</strong>{" "}
              {selectedStudent.enrollmentNo ||
                selectedStudent.admissionNumber ||
                "—"}
            </Text>
            <Text fz={14}>
              <strong>Classes:</strong>{" "}
              {(selectedStudent.classNames || []).join(", ") || "—"}
            </Text>
            <Text fz={14}>
              <strong>Parent Name:</strong> {selectedStudent.parentName || "—"}
            </Text>
            <Text fz={14}>
              <strong>Contact:</strong>{" "}
              {selectedStudent.parentNumber ||
                selectedStudent.phoneNumber?.[0] ||
                "—"}
            </Text>
          </Stack>
        )}
      </Modal>

      {/* Marksheet Details Modal */}
      <Modal
        opened={Boolean(selectedMarksheet)}
        onClose={() => setSelectedMarksheet(null)}
        title="Subject-Wise Marks Breakdown"
        centered
        size="lg"
      >
        {selectedMarksheet && (
          <Stack gap="sm">
            <Text fw={700}>
              {selectedMarksheet.student?.name} — {selectedMarksheet.name}
            </Text>
            <Table verticalSpacing="xs">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Subject</Table.Th>
                  <Table.Th>Theory</Table.Th>
                  <Table.Th>Practical</Table.Th>
                  <Table.Th>Obtained</Table.Th>
                  <Table.Th>Grade</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {(selectedMarksheet.marks || []).map((m: any, i: number) => (
                  <Table.Tr key={i}>
                    <Table.Td>{m.subjectName}</Table.Td>
                    <Table.Td>{m.theory_marks}</Table.Td>
                    <Table.Td>{m.practical_marks}</Table.Td>
                    <Table.Td fw={700}>{m.obtained_marks}</Table.Td>
                    <Table.Td>{m.grade}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        )}
      </Modal>
    </AppShell>
  );
}
