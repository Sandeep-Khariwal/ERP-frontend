"use client";

import React, { useEffect, useState } from "react";
import {
  Badge,
  Box,
  Checkbox,
  Modal,
  Text,
  Button,
  Flex,
  SimpleGrid,
  Stack,
  MultiSelect,
  TextInput,
  PasswordInput,
  LoadingOverlay,
  Group,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import Image from "next/image";
import { GetInstituteBatches } from "@/axios/institute/instituteSlice";
import { CreateAdmin } from "@/axios/admin/adminSlice";
import { CreateInstituteAdminAccount } from "@/axios/admin/adminManagementApi";
import { CreateTeacher } from "@/axios/teacher/TeacherPostApi";
import {
  containsOnlyDigits,
  ErrorNotification,
  SuccessNotification,
} from "@/app/helperFunction/Notification";
import { CreateUser } from "@/axios/user/UserPostApi";
import { UserTypes } from "@/enums";
import { GetAllSubjectsFromBatch } from "@/axios/batch/BatchGetApi";
import { Notifications } from "@mantine/notifications";

const PRINCIPAL_PERMISSION_OPTIONS = [
  { value: "VIEW_STUDENTS", label: "View Students" },
  { value: "VIEW_TEACHERS", label: "View Teachers" },
  { value: "VIEW_ATTENDANCE", label: "View Attendance" },
  { value: "MANAGE_ATTENDANCE", label: "Manage Attendance" },
  { value: "VIEW_EXAMS", label: "View Examinations" },
  { value: "MANAGE_EXAMS", label: "Manage Examinations" },
  { value: "VIEW_RESULTS", label: "View Results" },
  { value: "APPROVE_RESULTS", label: "Approve Results" },
  { value: "VIEW_DIARY", label: "View Daily Diary" },
  { value: "VIEW_ACADEMIC_REPORTS", label: "View Academic Reports" },
];

const DEFAULT_PRINCIPAL_PERMISSIONS = [
  "VIEW_STUDENTS",
  "VIEW_TEACHERS",
  "VIEW_ATTENDANCE",
  "VIEW_EXAMS",
  "VIEW_RESULTS",
  "VIEW_DIARY",
  "VIEW_ACADEMIC_REPORTS",
];

type StaffRoleOption = "ADMIN" | "PRINCIPAL" | "USER" | "TEACHER";

const AddStaffModal = (props: {
  isOpen: boolean;
  onClose: () => void;
  userType: UserTypes;
  instituteId: string;
  onreloadData: () => void;
}) => {
  const isMd = useMediaQuery(`(max-width: 968px)`);
  const rolesToShow: StaffRoleOption[] =
    props.userType === UserTypes.ADMIN
      ? ["ADMIN", "PRINCIPAL", "USER", "TEACHER"]
      : ["USER", "TEACHER"];

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState<StaffRoleOption>(
    rolesToShow[0],
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [principalPermissions, setPrincipalPermissions] = useState<string[]>(
    DEFAULT_PRINCIPAL_PERMISSIONS,
  );
  const [formData, setFormData] = useState<{
    selectedImage: string | null;
    name: string;
    phoneNo: string;
    email: string;
    password: string;
  }>({
    selectedImage: rolesToShow[0],
    name: "",
    phoneNo: "",
    email: "",
    password: "",
  });

  const [allBatches, setAllBatches] = useState<
    {
      label: string;
      value: string;
    }[]
  >([]);
  const [allSubjects, setAllSubjects] = useState<
    {
      label: string;
      value: string;
    }[]
  >([]);
  const [selectedBatches, setSelectedBatches] = useState<string[]>([]);
  const [selectedSujects, setSelectedSubjects] = useState<string[]>([]);

  // useEffect(() => {
  //   if (initialFormData) {
  //     setSelectedImageIndex(
  //       ["OWNER", "ADMIN", "TEACHER"].indexOf(initialFormData.selectedImage)
  //     );
  //     setSelectedBatches(initialFormData.batches);
  //     setFormData({
  //       selectedImage: initialFormData.selectedImage,
  //       name: initialFormData.name,
  //       phoneNo: initialFormData.phoneNo,
  //       email: initialFormData.email,
  //     });
  //   } else {
  //     setSelectedImageIndex(2);
  //     setSelectedBatches([]);
  //   }
  // }, [initialFormData]);

  const resetFormState = () => {
    setCurrentStep(1);
    setSelectedRole(rolesToShow[0]);
    setPrincipalPermissions(DEFAULT_PRINCIPAL_PERMISSIONS);
    setSelectedBatches([]);
    setSelectedSubjects([]);
    setFormData({
      selectedImage: rolesToShow[0],
      name: "",
      phoneNo: "",
      email: "",
      password: "",
    });
  };

  const handleCloseModal = () => {
    resetFormState();
    props.onClose();
  };

  const handleNext = () => {
    if (currentStep < 2) {
      setCurrentStep((prev) => prev + 1);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.name.trim() || !formData.phoneNo.trim() || !formData.email.trim()) {
      ErrorNotification("Name, phone number, and email are required.");
      return;
    }
    if (!emailRegex.test(formData.email.trim())) {
      ErrorNotification("Please enter a valid email address.");
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      ErrorNotification("Password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);
    if (selectedRole === "ADMIN") {
      // Add Admin
      CreateAdmin({
        name: formData.name.trim(),
        phone: formData.phoneNo.trim(),
        email: formData.email.trim(),
        password: formData.password,
        institute: props.instituteId,
      })
        .then(() => {
          setIsLoading(false);
          props.onreloadData();
          handleCloseModal();
          SuccessNotification("Admin Created Successfully!!");
        })
        .catch((e) => {
          const message = e?.response?.data?.message || "Failed to create admin.";
          ErrorNotification(message);
          setIsLoading(false);
        });
    } else if (selectedRole === "PRINCIPAL") {
      // Create Principal via institute-scoped Admin Management API (sets role PRINCIPAL & default academic permissions)
      CreateInstituteAdminAccount({
        name: formData.name.trim(),
        phone: formData.phoneNo.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: "PRINCIPAL",
        permissions: principalPermissions,
      })
        .then(() => {
          setIsLoading(false);
          props.onreloadData();
          handleCloseModal();
          SuccessNotification(
            "Principal Account Created! They can now sign in via the Principal login tab.",
          );
        })
        .catch((e) => {
          const message =
            e?.response?.data?.message || "Failed to create Principal account.";
          ErrorNotification(message);
          setIsLoading(false);
        });
    } else if (selectedRole === "USER") {
      // Add User
      CreateUser({
        name: formData.name.trim(),
        phone: formData.phoneNo.trim(),
        email: formData.email.trim(),
        password: formData.password,
        institute: props.instituteId,
      })
        .then(() => {
          setIsLoading(false);
          props.onreloadData();
          handleCloseModal();
          SuccessNotification("User Created Successfully!!");
        })
        .catch((e) => {
          const message = e?.response?.data?.message || "Failed to create user.";
          ErrorNotification(message);
          setIsLoading(false);
        });
    } else {
      if (!selectedBatches.length) {
        ErrorNotification("Select Batches!!");
        setIsLoading(false);
        return;
      }
      // Add Teacher
      CreateTeacher({
        name: formData.name.trim(),
        phone: formData.phoneNo.trim(),
        email: formData.email.trim(),
        password: formData.password,
        institute: props.instituteId,
        selectedBatches: selectedBatches,
        subjects: selectedSujects,
      })
        .then(() => {
          setIsLoading(false);
          props.onreloadData();
          handleCloseModal();
          SuccessNotification("Teacher Created Successfully!!");
        })
        .catch((e) => {
          setIsLoading(false);
          const message = e?.response?.data?.message || "Failed to create teacher.";
          ErrorNotification(message);
        });
    }
  };

  //get all batches from institute
  // Only needed once the modal is actually open — this component is
  // always mounted inside the dashboard (the Modal itself just stays
  // hidden when closed), so without this guard it fetched the batch
  // list on every dashboard load whether or not "Add Staff" was ever
  // opened.
  useEffect(() => {
    if (props.isOpen && props.instituteId) {
      GetInstituteBatches(props.instituteId)
        .then((x: any) => {
          const { batches } = x;
          const allBatches = batches.map((b: any) => {
            return {
              value: b._id,
              label: b.name,
            };
          });

          setAllBatches(allBatches);
        })
        .catch((e) => {
          console.log(e);
        });
    }
  }, [props.isOpen, props.instituteId]);

  // Dynamically load subjects for selected batches
  useEffect(() => {
    if (!selectedBatches.length) {
      setAllSubjects([]);
      setSelectedSubjects([]);
      return;
    }

    Promise.all(
      selectedBatches.map((bId) =>
        GetAllSubjectsFromBatch(bId).catch(() => ({
          subjects: { subjects: [], optionalSubjects: [] },
        }))
      )
    ).then((results: any[]) => {
      const unique = new Map<string, { label: string; value: string }>();
      results.forEach((res) => {
        const rawRegular =
          res?.subjects?.subjects ||
          (Array.isArray(res?.subjects) ? res.subjects : []);
        const rawOptional = res?.subjects?.optionalSubjects || [];
        const combined = [...rawRegular, ...rawOptional];

        combined.forEach((s: any) => {
          if (s && s._id && s.name && !unique.has(s._id)) {
            unique.set(s._id, {
              value: s._id,
              label: s.name,
            });
          }
        });
      });
      const list = Array.from(unique.values());
      setAllSubjects(list);

      // Prune selected subjects that are no longer available in the selected batches
      const validIds = new Set(list.map((item) => item.value));
      setSelectedSubjects((prev) => prev.filter((id) => validIds.has(id)));
    });
  }, [selectedBatches]);

  // function updateTeacher() {
  //   if (initialFormData) {
  //     let removedbatches: string[] = [];
  //     initialFormData.batches.forEach((batch: any) => {
  //       if (!selectedBatches.includes(batch)) {
  //         removedbatches.push(batch);
  //       }
  //     });
  //     onUpdateprofile({
  //       _id: initialFormData._id,
  //       name: formData.name,
  //       email: formData.email,
  //       phoneNo: formData.phoneNo,
  //       role:
  //         selectedImageIndex === 0
  //           ? "OWNER"
  //           : selectedImageIndex === 1
  //           ? "ADMIN"
  //           : "TEACHER",
  //       batches: selectedBatches,
  //       removedbatches: removedbatches,
  //     });
  //   }
  // }

  const handleRoleSelect = (role: StaffRoleOption) => {
    setFormData({ ...formData, selectedImage: role });
    setSelectedRole(role);
  };

  function isDisabledNextButton() {
    if (currentStep === 1 && !selectedRole) {
      return true;
    }
    if (currentStep === 2) {
      if (
        !formData.name.trim() ||
        !formData.phoneNo.trim() ||
        !formData.email.trim() ||
        !formData.password
      ) {
        return true;
      }
      if (selectedRole === "TEACHER" && selectedBatches.length === 0) {
        return true;
      }
    }
    if (currentStep === 3 || isLoading) {
      return true;
    }
    return false;
  }

  function getRequiredImage(role: StaffRoleOption) {
    if (role === "ADMIN" || role === "PRINCIPAL") {
      return `/admin.png`;
    }
    if (role === "USER") {
      return `/user.avif`;
    }
    return `/teacher.png`;
  }

  const togglePermission = (perm: string) => {
    setPrincipalPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm],
    );
  };

  return (
    <Modal
      title={currentStep === 1 ? "Add Staff Member" : `Create ${selectedRole}`}
      opened={props.isOpen}
      onClose={handleCloseModal}
      size={selectedRole === "PRINCIPAL" && currentStep === 2 ? "lg" : "md"}
      zIndex={1200}
    >
      <Stack>
        <LoadingOverlay visible={isLoading} />
        <Notifications />
        {currentStep === 1 && (
          <SimpleGrid
            cols={{ base: 2, sm: rolesToShow.length > 3 ? 4 : 2 }}
            spacing="sm"
          >
            {rolesToShow.map((role) => (
              <Stack
                key={role}
                style={{
                  border:
                    selectedRole === role
                      ? "2px solid #4B65F6"
                      : "1px solid #D1D5DB",
                  backgroundColor:
                    selectedRole === role ? "#EFF1FE" : "transparent",
                  cursor: "pointer",
                  borderRadius: "10px",
                  padding: "12px 8px",
                }}
                onClick={() => handleRoleSelect(role)}
                align="center"
                justify="center"
                h="130px"
              >
                <Image
                  src={getRequiredImage(role)}
                  alt={role}
                  width={40}
                  height={40}
                />

                <Text fw={600} fz="sm">
                  {role}
                </Text>
                {role === "PRINCIPAL" && (
                  <Badge size="xs" color="indigo" variant="light">
                    Academic
                  </Badge>
                )}
              </Stack>
            ))}
          </SimpleGrid>
        )}

        {currentStep === 2 && (
          <>
            <Group justify="space-between">
              <Text fz="xs" c="dimmed">
                Role Selected
              </Text>
              <Badge color={selectedRole === "PRINCIPAL" ? "indigo" : "blue"}>
                {selectedRole}
              </Badge>
            </Group>

            <TextInput
              placeholder={
                selectedRole === "PRINCIPAL"
                  ? "Enter Principal's full name"
                  : "Name"
              }
              title="Name"
              label="Full Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
            <TextInput
              title="Phone Number"
              label="Phone Number"
              placeholder="Enter 10-digit Phone Number"
              maxLength={10}
              value={formData.phoneNo}
              onChange={(e) => {
                if (containsOnlyDigits(e.currentTarget.value)) {
                  setFormData({ ...formData, phoneNo: e.target.value });
                }
              }}
              required
            />
            <TextInput
              type="email"
              title="Email"
              label="Email Address"
              placeholder="Enter Email ID here"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
            <PasswordInput
              title="Create Password"
              label="Login Password"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.currentTarget.value })
              }
              required
            />

            {selectedRole === "PRINCIPAL" && (
              <Box
                p="sm"
                style={{
                  border: "1px solid #E2E8F0",
                  borderRadius: "10px",
                  backgroundColor: "#F8FAFC",
                }}
              >
                <Text fz="xs" fw={700} c="#1B2559" mb={4}>
                  Principal Academic Permissions
                </Text>
                <Text fz={11} c="dimmed" mb="xs">
                  Financial, fee billing, admin management, and platform controls remain restricted by default.
                </Text>
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xs">
                  {PRINCIPAL_PERMISSION_OPTIONS.map((perm) => (
                    <Checkbox
                      key={perm.value}
                      label={perm.label}
                      size="xs"
                      checked={principalPermissions.includes(perm.value)}
                      onChange={() => togglePermission(perm.value)}
                    />
                  ))}
                </SimpleGrid>
              </Box>
            )}

            {selectedRole === "TEACHER" && (
              <MultiSelect
                data={allBatches}
                value={selectedBatches}
                onChange={(value: string[]) => setSelectedBatches(value)}
                placeholder="Select Batches"
                label="Select Batches"
                searchable
                clearable
                comboboxProps={{ withinPortal: true, zIndex: 1300 }}
              />
            )}
            {selectedRole === "TEACHER" && (
              <MultiSelect
                data={allSubjects}
                value={selectedSujects}
                onChange={(value: string[]) => setSelectedSubjects(value)}
                placeholder={
                  !selectedBatches.length
                    ? "Select batches first"
                    : allSubjects.length === 0
                    ? "No subjects in selected batches"
                    : "Select Subjects"
                }
                label="Select Subjects"
                disabled={!selectedBatches.length}
                searchable
                clearable
                comboboxProps={{ withinPortal: true, zIndex: 1300 }}
              />
            )}
          </>
        )}
      </Stack>

      <Flex justify="flex-end" mt={20} pr={4}>
        <Button
          id="cancel-btn"
          onClick={() => {
            if (currentStep === 1) {
              handleCloseModal();
            } else {
              setCurrentStep(currentStep - 1);
            }
          }}
          size="md"
          style={{
            backgroundColor: "white",
            color: "black",
            border: "1px solid #808080",
            padding: "11px, 13px, 11px, 13px",
            borderRadius: "20px",
          }}
        >
          <Text fz={14} fw={700}>
            {currentStep === 1 ? "Cancel" : "Back"}
          </Text>
        </Button>

        {currentStep !== 3 && (
          <Button
            onClick={handleNext}
            py={5}
            style={{
              backgroundColor: "",
              borderRadius: "20px",
              marginLeft: "8px",
              cursor: "pointer",
            }}
            px={32}
            bg="#4B65F6"
            size="md"
            variant={isDisabledNextButton() ? "outline" : "filled"}
            disabled={isDisabledNextButton()}
          >
            <Text fz={14} fw={700}>
              {currentStep === 1
                ? "Next"
                : selectedRole === "PRINCIPAL"
                  ? "Create Principal"
                  : `Create ${selectedRole}`}
            </Text>
          </Button>
        )}
      </Flex>
    </Modal>
  );
};

export default AddStaffModal;
