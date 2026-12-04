"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import {
  Box,
  Button,
  TextInput,
  Table,
  Text,
  Title,
  Group,
  Stack,
  Badge,
  ActionIcon,
  Textarea,
  Paper,
  Divider,
  Modal,
  Grid,
  Card,
  ScrollArea,
  ThemeIcon,
  Tooltip,
  Flex,
  LoadingOverlay,
  Tabs as MantineTabs,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useMediaQuery, useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconCalendar,
  IconBook,
  IconFlask,
  IconLanguage,
  IconGlobe,
  IconDeviceDesktop,
  IconLetterA,
  IconCheck,
  IconX,
  IconEye,
  IconDeviceFloppy,
  IconSend,
  IconQuote,
  IconUserCheck,
  IconHistory,
  IconWriting,
} from "@tabler/icons-react";
import { DateValue } from "@mantine/dates";
import { SaveDailyDiaryApi } from "@/axios/institute/InstitutePostApi";
import {
  GetDailyDiaryApi,
  GetDailyDiaryHistoryApi,
} from "@/axios/institute/InstituteGetApi";
import { DeleteDiary } from "@/axios/institute/InstitutePutApi";
import { GetAllSubjectsFromBatch } from "@/axios/batch/BatchGetApi";
import { useAppSelector } from "@/app/redux/redux.hooks";

// ─── Interfaces ─────────────────────────────────────────────────────────────

interface SubjectRow {
  subjectId?: string;
  subjectName: string;
  classWork: string;
  homework: string;
  additionalInstructions?: string;
}

interface DailyDiaryRecord {
  _id: string;
  batch: any;
  date: string;
  teacher: string;
  classInchargeName?: string;
  thoughtOfTheDay?: string;
  status: "DRAFT" | "SUBMITTED";
  submittedAt?: string;
  subjects: SubjectRow[];
  createdAt: string;
}

interface DiaryPageProps {
  batchId: string;
  batchName?: string;
  instituteId?: string;
  subjects?: any[];
}

function getSubjectIcon(subject: string) {
  const s = (subject || "").toLowerCase();
  if (s.includes("math")) return <IconBook size={18} />;
  if (s.includes("sci")) return <IconFlask size={18} />;
  if (s.includes("eng")) return <IconLanguage size={18} />;
  if (s.includes("soc") || s.includes("sst")) return <IconGlobe size={18} />;
  if (s.includes("comp") || s.includes("it")) return <IconDeviceDesktop size={18} />;
  if (s.includes("hindi")) return <IconLetterA size={18} />;
  return <IconBook size={18} />;
}

export default function DiaryPage({
  batchId,
  batchName = "Selected Class",
  instituteId,
  subjects: initialSubjects = [],
}: DiaryPageProps) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const teacherDetails = useAppSelector((state: any) => state.teacherSlice?.teacherDetails);
  const instituteDetails = useAppSelector((state: any) => state.instituteSlice?.instituteDetails);

  // Active Tab: "entry" or "history"
  const [activeTab, setActiveTab] = useState<string>("entry");

  // Selected Date
  const [selectedDate, setSelectedDate] = useState<DateValue>(new Date());

  // Form fields
  const [classIncharge, setClassIncharge] = useState<string>("");
  const [thoughtOfTheDay, setThoughtOfTheDay] = useState<string>("");
  const [subjectRows, setSubjectRows] = useState<SubjectRow[]>([]);
  const [customSubjectName, setCustomSubjectName] = useState<string>("");

  // Loading & submission state
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [currentDiaryId, setCurrentDiaryId] = useState<string | null>(null);
  const [diaryStatus, setDiaryStatus] = useState<"DRAFT" | "SUBMITTED" | null>(null);

  // History & Preview
  const [historyList, setHistoryList] = useState<DailyDiaryRecord[]>([]);
  const [previewOpened, { open: openPreview, close: closePreview }] = useDisclosure(false);
  const [previewDiary, setPreviewDiary] = useState<any>(null);

  // Initialize teacher name
  useEffect(() => {
    if (teacherDetails?.name && !classIncharge) {
      setClassIncharge(teacherDetails.name);
    }
  }, [teacherDetails]);

  // Load subjects from batch
  const loadBatchSubjects = useCallback(async () => {
    try {
      let subs = initialSubjects;
      if (!subs || subs.length === 0) {
        const res: any = await GetAllSubjectsFromBatch(batchId);
        subs = res?.subjects?.subjects || res?.subjects || [];
      }

      const rows: SubjectRow[] = (subs || []).map((sub: any) => ({
        subjectId: typeof sub === "object" ? sub._id : undefined,
        subjectName: typeof sub === "object" ? sub.name : String(sub),
        classWork: "",
        homework: "",
        additionalInstructions: "",
      }));

      return rows;
    } catch {
      return [];
    }
  }, [batchId, initialSubjects]);

  // Load diary for selected date
  const loadDiaryForDate = useCallback(
    async (date: Date) => {
      setIsLoading(true);
      try {
        const dateStr = date.toISOString().split("T")[0];
        const res: any = await GetDailyDiaryApi(batchId, dateStr);

        const defaultRows = await loadBatchSubjects();

        if (res && res.diary) {
          const d = res.diary;
          setCurrentDiaryId(d._id);
          setDiaryStatus(d.status);
          setClassIncharge(d.classInchargeName || d.teacher || teacherDetails?.name || "");
          setThoughtOfTheDay(d.thoughtOfTheDay || "");

          if (d.subjects && d.subjects.length > 0) {
            // Merge with default rows so any newly added subjects are visible
            const existingMap = new Map(d.subjects.map((s: any) => [s.subjectName.toLowerCase(), s]));
            const merged = defaultRows.map((dr) => {
              const found: any = existingMap.get(dr.subjectName.toLowerCase());
              return found
                ? {
                    subjectId: found.subjectId || dr.subjectId,
                    subjectName: found.subjectName,
                    classWork: found.classWork || "",
                    homework: found.homework || "",
                    additionalInstructions: found.additionalInstructions || "",
                  }
                : dr;
            });

            // Append any custom subjects in diary not in default
            d.subjects.forEach((s: any) => {
              if (!merged.some((m) => m.subjectName.toLowerCase() === s.subjectName.toLowerCase())) {
                merged.push({
                  subjectId: s.subjectId,
                  subjectName: s.subjectName,
                  classWork: s.classWork || "",
                  homework: s.homework || "",
                  additionalInstructions: s.additionalInstructions || "",
                });
              }
            });

            setSubjectRows(merged);
          } else {
            setSubjectRows(defaultRows);
          }
        } else {
          setCurrentDiaryId(null);
          setDiaryStatus(null);
          setThoughtOfTheDay("");
          setSubjectRows(defaultRows);
        }
      } catch (err: any) {
        console.error("Error loading diary:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [batchId, loadBatchSubjects, teacherDetails]
  );

  // Load history of daily diaries
  const loadDiaryHistory = useCallback(async () => {
    try {
      const res: any = await GetDailyDiaryHistoryApi(batchId);
      if (res && res.diaries) {
        setHistoryList(res.diaries);
      }
    } catch (err) {
      console.error("Error loading diary history:", err);
    }
  }, [batchId]);

  // Initial load
  useEffect(() => {
    if (selectedDate) {
      loadDiaryForDate(new Date(selectedDate));
    }
    loadDiaryHistory();
  }, [batchId, selectedDate, loadDiaryForDate, loadDiaryHistory]);

  // Handle subject row text changes
  const handleRowChange = (index: number, field: "classWork" | "homework" | "additionalInstructions", value: string) => {
    setSubjectRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  // Add custom subject
  const handleAddCustomSubject = () => {
    if (!customSubjectName.trim()) return;
    setSubjectRows((prev) => [
      ...prev,
      {
        subjectName: customSubjectName.trim(),
        classWork: "",
        homework: "",
        additionalInstructions: "",
      },
    ]);
    setCustomSubjectName("");
    notifications.show({
      title: "Subject Added",
      message: `${customSubjectName.trim()} added to today's diary.`,
      color: "green",
      icon: <IconCheck size={16} />,
    });
  };

  // Save or submit diary
  const handleSaveDiary = async (status: "DRAFT" | "SUBMITTED") => {
    if (!selectedDate) {
      notifications.show({
        title: "Validation Error",
        message: "Please select a diary date.",
        color: "red",
        icon: <IconX size={16} />,
      });
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        institute: instituteId || instituteDetails?._id,
        batchId,
        teacher: classIncharge || teacherDetails?.name || "Class Teacher",
        classInchargeName: classIncharge || teacherDetails?.name || "",
        date: new Date(selectedDate).toISOString(),
        thoughtOfTheDay: thoughtOfTheDay.trim(),
        status,
        subjects: subjectRows,
      };

      const res: any = await SaveDailyDiaryApi(payload);

      if (res && (res.status === 200 || res.diary)) {
        setDiaryStatus(status);
        setCurrentDiaryId(res.diary?._id || currentDiaryId);
        notifications.show({
          title: status === "SUBMITTED" ? "Diary Submitted" : "Draft Saved",
          message:
            status === "SUBMITTED"
              ? "Daily Diary has been submitted and push notifications sent to parents!"
              : "Daily Diary draft saved successfully.",
          color: status === "SUBMITTED" ? "green" : "blue",
          icon: <IconCheck size={16} />,
        });
        loadDiaryHistory();
      } else {
        throw new Error(res?.message || "Failed to save diary");
      }
    } catch (err: any) {
      notifications.show({
        title: "Error",
        message: err.message || "Something went wrong while saving diary.",
        color: "red",
        icon: <IconX size={16} />,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete diary record
  const handleDeleteDiary = async (id: string) => {
    if (!confirm("Are you sure you want to delete this diary record?")) return;
    try {
      await DeleteDiary(id);
      notifications.show({
        title: "Deleted",
        message: "Diary record has been removed.",
        color: "blue",
        icon: <IconCheck size={16} />,
      });
      loadDiaryHistory();
      if (currentDiaryId === id) {
        setCurrentDiaryId(null);
        setDiaryStatus(null);
        loadDiaryForDate(selectedDate ? new Date(selectedDate) : new Date());
      }
    } catch {
      notifications.show({
        title: "Error",
        message: "Failed to delete diary record.",
        color: "red",
        icon: <IconX size={16} />,
      });
    }
  };

  // Open Preview Modal
  const handleOpenPreview = () => {
    setPreviewDiary({
      date: selectedDate ? new Date(selectedDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Today",
      batchName,
      schoolName: instituteDetails?.name || "ShikshaPay School",
      classIncharge: classIncharge || "Class In-Charge",
      thoughtOfTheDay: thoughtOfTheDay || "Knowledge is power.",
      subjects: subjectRows.filter((s) => s.classWork || s.homework || s.subjectName),
      status: diaryStatus || "DRAFT",
    });
    openPreview();
  };

  return (
    <Box p={isMobile ? "xs" : "md"} pos="relative">
      <LoadingOverlay visible={isLoading || isSaving} overlayProps={{ blur: 1 }} />

      {/* Main Tabs: Entry Form vs. Past Submissions */}
      <Paper p="md" radius="md" withBorder mb="lg" bg="white">
        <Flex justify="space-between" align="center" wrap="wrap" gap="md">
          <Group>
            <ThemeIcon size={42} radius="md" color="violet">
              <IconBook size={24} />
            </ThemeIcon>
            <Box>
              <Title order={3} c="#1e293b">
                Daily Diary & Homework
              </Title>
              <Text fz="sm" c="dimmed">
                Single unified diary for <strong>{batchName}</strong>. Fill classwork & homework for all subjects in one submission.
              </Text>
            </Box>
          </Group>

          <MantineTabs value={activeTab} onChange={(val) => setActiveTab(val || "entry")}>
            <MantineTabs.List>
              <MantineTabs.Tab value="entry" leftSection={<IconWriting size={16} />}>
                Diary Entry Form
              </MantineTabs.Tab>
              <MantineTabs.Tab value="history" leftSection={<IconHistory size={16} />}>
                Past Diaries ({historyList.length})
              </MantineTabs.Tab>
            </MantineTabs.List>
          </MantineTabs>
        </Flex>
      </Paper>

      {/* TAB 1: ENTRY FORM */}
      {activeTab === "entry" && (
        <Stack gap="lg">
          {/* Top Control Bar: Class, Date, In-Charge, Thought of the Day */}
          <Paper p="md" radius="md" withBorder bg="white">
            <Grid gutter="md" align="flex-end">
              <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                <Text fz="xs" fw={700} c="dimmed" tt="uppercase" mb={4}>
                  Class & Section
                </Text>
                <TextInput
                  value={batchName}
                  disabled
                  styles={{ input: { fontWeight: 600, backgroundColor: "#f8fafc" } }}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                <Text fz="xs" fw={700} c="dimmed" tt="uppercase" mb={4}>
                  Diary Date
                </Text>
                <DatePickerInput
                  value={selectedDate}
                  onChange={(d) => setSelectedDate(d)}
                  leftSection={<IconCalendar size={18} />}
                  maxDate={new Date()}
                  clearable={false}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                <Text fz="xs" fw={700} c="dimmed" tt="uppercase" mb={4}>
                  Class In-Charge
                </Text>
                <TextInput
                  placeholder="Teacher / In-Charge Name"
                  value={classIncharge}
                  onChange={(e) => setClassIncharge(e.target.value)}
                  leftSection={<IconUserCheck size={18} />}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                <Flex align="center" justify="flex-start" h="100%" gap="xs">
                  {diaryStatus === "SUBMITTED" ? (
                    <Badge color="green" size="lg" variant="light" leftSection={<IconCheck size={14} />}>
                      Submitted for {selectedDate ? new Date(selectedDate).toLocaleDateString("en-IN") : ""}
                    </Badge>
                  ) : diaryStatus === "DRAFT" ? (
                    <Badge color="yellow" size="lg" variant="light">
                      Saved Draft
                    </Badge>
                  ) : (
                    <Badge color="gray" size="lg" variant="light">
                      New Entry
                    </Badge>
                  )}
                </Flex>
              </Grid.Col>

              <Grid.Col span={12}>
                <TextInput
                  label="Thought of the Day"
                  placeholder="e.g. The roots of education are bitter, but the fruit is sweet. — Aristotle"
                  value={thoughtOfTheDay}
                  onChange={(e) => setThoughtOfTheDay(e.target.value)}
                  leftSection={<IconQuote size={18} />}
                  styles={{ label: { fontWeight: 600, marginBottom: 4 } }}
                />
              </Grid.Col>
            </Grid>
          </Paper>

          {/* Subject-wise Form Table */}
          <Paper p="md" radius="md" withBorder bg="white">
            <Group justify="space-between" mb="md" wrap="wrap">
              <Box>
                <Title order={4} c="#1e293b">
                  Subject-Wise Classwork & Homework
                </Title>
                <Text fz="xs" c="dimmed">
                  Enter classwork and homework for each subject. Leave blank if no work was assigned.
                </Text>
              </Box>

              {/* Add custom subject row if needed */}
              <Group gap="xs">
                <TextInput
                  size="xs"
                  placeholder="Add other subject..."
                  value={customSubjectName}
                  onChange={(e) => setCustomSubjectName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddCustomSubject()}
                />
                <Button size="xs" variant="light" color="violet" onClick={handleAddCustomSubject} leftSection={<IconPlus size={14} />}>
                  Add
                </Button>
              </Group>
            </Group>

            {subjectRows.length === 0 ? (
              <Box p="xl" ta="center">
                <Text c="dimmed">No subjects found for this class. You can add subjects using the box above.</Text>
              </Box>
            ) : (
              <ScrollArea>
                <Table striped highlightOnHover withTableBorder withColumnBorders verticalSpacing="sm">
                  <Table.Thead bg="#f8fafc">
                    <Table.Tr>
                      <Table.Th style={{ width: "220px" }}>Subject</Table.Th>
                      <Table.Th>Class Work (C.W.)</Table.Th>
                      <Table.Th>Homework (H.W.)</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {subjectRows.map((row, idx) => (
                      <Table.Tr key={row.subjectId || row.subjectName + idx}>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <ThemeIcon size={32} radius="md" variant="light" color="violet">
                              {getSubjectIcon(row.subjectName)}
                            </ThemeIcon>
                            <Box>
                              <Text fw={600} fz="sm">
                                {row.subjectName}
                              </Text>
                            </Box>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Textarea
                            placeholder="Enter classwork done today..."
                            autosize
                            minRows={2}
                            maxRows={5}
                            value={row.classWork}
                            onChange={(e) => handleRowChange(idx, "classWork", e.target.value)}
                          />
                        </Table.Td>
                        <Table.Td>
                          <Textarea
                            placeholder="Enter homework assigned for today..."
                            autosize
                            minRows={2}
                            maxRows={5}
                            value={row.homework}
                            onChange={(e) => handleRowChange(idx, "homework", e.target.value)}
                          />
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </ScrollArea>
            )}

            {/* Bottom Actions */}
            <Divider my="lg" />
            <Flex justify="space-between" align="center" wrap="wrap" gap="md">
              <Group>
                <Button variant="default" leftSection={<IconEye size={18} />} onClick={handleOpenPreview}>
                  Preview WhatsApp-Style Card
                </Button>
              </Group>

              <Group>
                <Button
                  variant="outline"
                  color="blue"
                  leftSection={<IconDeviceFloppy size={18} />}
                  onClick={() => handleSaveDiary("DRAFT")}
                  loading={isSaving}
                >
                  Save as Draft
                </Button>
                <Button
                  color="violet"
                  leftSection={<IconSend size={18} />}
                  onClick={() => handleSaveDiary("SUBMITTED")}
                  loading={isSaving}
                >
                  {diaryStatus === "SUBMITTED" ? "Update & Notify Parents" : "Submit Diary & Notify Parents"}
                </Button>
              </Group>
            </Flex>
          </Paper>
        </Stack>
      )}

      {/* TAB 2: PAST DIARIES HISTORY */}
      {activeTab === "history" && (
        <Paper p="md" radius="md" withBorder bg="white">
          <Group justify="space-between" mb="md">
            <Box>
              <Title order={4} c="#1e293b">
                Past Daily Diaries for {batchName}
              </Title>
              <Text fz="xs" c="dimmed">
                Inspect, preview, edit, or delete submitted and draft daily diaries.
              </Text>
            </Box>
            <Button
              size="xs"
              variant="light"
              color="violet"
              leftSection={<IconPlus size={14} />}
              onClick={() => {
                setSelectedDate(new Date());
                setActiveTab("entry");
              }}
            >
              New Today Entry
            </Button>
          </Group>

          {historyList.length === 0 ? (
            <Box p="xl" ta="center">
              <Text c="dimmed">No past diary entries found for this class.</Text>
            </Box>
          ) : (
            <Table striped highlightOnHover withTableBorder verticalSpacing="sm">
              <Table.Thead bg="#f8fafc">
                <Table.Tr>
                  <Table.Th>Date</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>In-Charge</Table.Th>
                  <Table.Th>Thought of the Day</Table.Th>
                  <Table.Th>Subjects Covered</Table.Th>
                  <Table.Th ta="right">Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {historyList.map((item) => {
                  const dDate = new Date(item.date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  });
                  return (
                    <Table.Tr key={item._id}>
                      <Table.Td fw={600}>{dDate}</Table.Td>
                      <Table.Td>
                        <Badge color={item.status === "SUBMITTED" ? "green" : "yellow"} variant="light">
                          {item.status}
                        </Badge>
                      </Table.Td>
                      <Table.Td>{item.classInchargeName || item.teacher || "—"}</Table.Td>
                      <Table.Td style={{ maxWidth: 250 }}>
                        <Text fz="xs" lineClamp={2} c="dimmed">
                          {item.thoughtOfTheDay || "—"}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text fz="xs">
                          {item.subjects && item.subjects.length > 0
                            ? item.subjects.map((s) => s.subjectName).join(", ")
                            : "—"}
                        </Text>
                      </Table.Td>
                      <Table.Td ta="right">
                        <Group gap="xs" justify="flex-end">
                          <Tooltip label="Preview WhatsApp Card">
                            <ActionIcon
                              variant="light"
                              color="blue"
                              onClick={() => {
                                setPreviewDiary({
                                  date: dDate,
                                  batchName,
                                  schoolName: instituteDetails?.name || "ShikshaPay School",
                                  classIncharge: item.classInchargeName || item.teacher || "Class In-Charge",
                                  thoughtOfTheDay: item.thoughtOfTheDay || "Knowledge is power.",
                                  subjects: item.subjects || [],
                                  status: item.status,
                                });
                                openPreview();
                              }}
                            >
                              <IconEye size={16} />
                            </ActionIcon>
                          </Tooltip>

                          <Tooltip label="Edit this diary">
                            <ActionIcon
                              variant="light"
                              color="violet"
                              onClick={() => {
                                setSelectedDate(new Date(item.date));
                                setActiveTab("entry");
                              }}
                            >
                              <IconEdit size={16} />
                            </ActionIcon>
                          </Tooltip>

                          <Tooltip label="Delete diary">
                            <ActionIcon variant="light" color="red" onClick={() => handleDeleteDiary(item._id)}>
                              <IconTrash size={16} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          )}
        </Paper>
      )}

      {/* WHATSAPP-STYLE PREVIEW MODAL */}
      <Modal opened={previewOpened} onClose={closePreview} title="Daily Diary WhatsApp-Style Preview" size="lg" centered>
        {previewDiary && (
          <Box p="xs">
            <Paper
              p="lg"
              radius="lg"
              withBorder
              style={{
                borderColor: "#25D366",
                borderWidth: 2,
                backgroundColor: "#F0FDF4",
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
              }}
            >
              {/* Header */}
              <Box ta="center" mb="md">
                <Title order={3} c="#166534">
                  {previewDiary.schoolName}
                </Title>
                <Text fz="sm" fw={600} c="#15803d">
                  DAILY DIARY / HOMEWORK
                </Text>
                <Divider my="sm" color="#86EFAC" />
                <Grid gutter="xs">
                  <Grid.Col span={6} ta="left">
                    <Text fz="xs" c="dimmed">
                      Class & Section: <strong>{previewDiary.batchName}</strong>
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={6} ta="right">
                    <Text fz="xs" c="dimmed">
                      Date: <strong>{previewDiary.date}</strong>
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={12} ta="left">
                    <Text fz="xs" c="dimmed">
                      Class In-Charge: <strong>{previewDiary.classIncharge}</strong>
                    </Text>
                  </Grid.Col>
                </Grid>
              </Box>

              {/* Thought of the Day */}
              {previewDiary.thoughtOfTheDay && (
                <Paper p="xs" radius="md" mb="md" bg="#DCFCE7" withBorder style={{ borderColor: "#86EFAC" }}>
                  <Text fz="xs" fw={700} c="#166534" mb={2}>
                    ✨ Thought of the Day:
                  </Text>
                  <Text fz="xs" fs="italic" c="#14532D">
                    "{previewDiary.thoughtOfTheDay}"
                  </Text>
                </Paper>
              )}

              {/* Subject Table */}
              <Table withTableBorder withColumnBorders verticalSpacing="xs" bg="white" style={{ borderRadius: 8, overflow: "hidden" }}>
                <Table.Thead bg="#DCFCE7">
                  <Table.Tr>
                    <Table.Th style={{ width: "25%" }}>Subject</Table.Th>
                    <Table.Th style={{ width: "37%" }}>Class Work</Table.Th>
                    <Table.Th style={{ width: "38%" }}>Homework</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {previewDiary.subjects && previewDiary.subjects.length > 0 ? (
                    previewDiary.subjects.map((sub: any, idx: number) => (
                      <Table.Tr key={idx}>
                        <Table.Td fw={700} c="#1e293b" fz="xs">
                          {sub.subjectName}
                        </Table.Td>
                        <Table.Td fz="xs" c="#334155">
                          {sub.classWork || "—"}
                        </Table.Td>
                        <Table.Td fz="xs" c="#334155">
                          {sub.homework || "—"}
                        </Table.Td>
                      </Table.Tr>
                    ))
                  ) : (
                    <Table.Tr>
                      <Table.Td colSpan={3} ta="center">
                        <Text fz="xs" c="dimmed">
                          No subjects assigned
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  )}
                </Table.Tbody>
              </Table>

              {/* Footer */}
              <Flex justify="space-between" align="center" mt="md" pt="sm" style={{ borderTop: "1px dashed #86EFAC" }}>
                <Text fz="10px" c="dimmed">
                  Generated by ShikshaPay ERP
                </Text>
                <Text fz="10px" fw={600} c="#166534">
                  Authorized Teacher Signature
                </Text>
              </Flex>
            </Paper>

            <Group justify="flex-end" mt="md">
              <Button variant="default" onClick={closePreview}>
                Close
              </Button>
            </Group>
          </Box>
        )}
      </Modal>
    </Box>
  );
}
