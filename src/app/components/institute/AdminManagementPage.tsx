"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  Divider,
  Flex,
  Group,
  LoadingOverlay,
  Menu,
  Modal,
  PasswordInput,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import {
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconPlus,
  IconPower,
  IconSearch,
  IconShieldCheck,
  IconTrash,
  IconUserCheck,
} from "@tabler/icons-react";
import {
  CreateInstituteAdminAccount,
  DeleteInstituteAdminAccount,
  GetMyAdminProfile,
  ListInstituteAdmins,
  UpdateInstituteAdminAccount,
  UpdateInstituteAdminStatus,
  UpdateMyAdminProfile,
} from "@/axios/admin/adminManagementApi";
import {
  ErrorNotification,
  SuccessNotification,
} from "@/app/helperFunction/Notification";
import { SaveUserToken } from "@/axios/LocalStorageUtility";
import { useAppDispatch } from "@/app/redux/redux.hooks";
import { setAdminDetails } from "@/app/redux/slices/adminSlice";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export interface InstituteAdminAccount {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  permissions: string[];
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  instituteId: string;
  accountSource: "ADMIN" | "USER";
}

const ROLE_COLORS: Record<string, string> = {
  ACADEMY_OWNER: "grape",
  ADMIN: "blue",
  BRANCH_ADMIN: "indigo",
  SUB_ADMIN: "cyan",
  PRINCIPAL: "teal",
  USER: "gray",
};

const PERMISSION_LABELS: Record<string, string> = {
  VIEW_STUDENTS: "View Students",
  VIEW_TEACHERS: "View Teachers",
  VIEW_ATTENDANCE: "View Attendance",
  MANAGE_ATTENDANCE: "Manage / Update Attendance",
  VIEW_EXAMS: "View Examinations",
  MANAGE_EXAMS: "Manage Examinations",
  VIEW_RESULTS: "View Results & Marksheets",
  APPROVE_RESULTS: "Approve / Publish Results",
  VIEW_DIARY: "View Daily Diary",
  VIEW_ACADEMIC_REPORTS: "View Academic Reports",
};

const DEFAULT_PRINCIPAL_PERMS = [
  "VIEW_STUDENTS",
  "VIEW_TEACHERS",
  "VIEW_ATTENDANCE",
  "VIEW_EXAMS",
  "VIEW_RESULTS",
  "VIEW_DIARY",
  "VIEW_ACADEMIC_REPORTS",
];

function formatDateTime(val?: string | null) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminManagementPage() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [myAccount, setMyAccount] = useState<InstituteAdminAccount | null>(null);
  const [accounts, setAccounts] = useState<InstituteAdminAccount[]>([]);
  const [recentAudits, setRecentAudits] = useState<any[]>([]);
  const [availablePermissions, setAvailablePermissions] = useState<string[]>(
    Object.keys(PERMISSION_LABELS),
  );
  const [permissionsInfo, setPermissionsInfo] = useState({
    canManageOthers: false,
    canChangeRoles: false,
    canChangeStatus: false,
  });
  const [listForbidden, setListForbidden] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // View Details Modal
  const [viewAccount, setViewAccount] = useState<InstituteAdminAccount | null>(
    null,
  );

  // Edit Account Modal (self or other)
  const [editTarget, setEditTarget] = useState<InstituteAdminAccount | null>(
    null,
  );
  const [editIsSelf, setEditIsSelf] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "ADMIN",
    active: true,
    permissions: [] as string[],
    newPassword: "",
    confirmPassword: "",
  });
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});

  // Create Account Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "ADMIN",
    permissions: [...DEFAULT_PRINCIPAL_PERMS],
    password: "",
    confirmPassword: "",
  });
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});

  // Status Confirmation Modal
  const [statusTarget, setStatusTarget] =
    useState<InstituteAdminAccount | null>(null);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] =
    useState<InstituteAdminAccount | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const meRes = await GetMyAdminProfile();
      if (meRes?.account) {
        setMyAccount(meRes.account);
      }
      if (Array.isArray(meRes?.availablePermissions)) {
        setAvailablePermissions(meRes.availablePermissions);
      }

      try {
        const listRes = await ListInstituteAdmins();
        setAccounts(listRes?.accounts || []);
        setRecentAudits(listRes?.recentAudits || []);
        if (listRes?.currentUser) {
          setPermissionsInfo({
            canManageOthers: Boolean(listRes.currentUser.canManageOthers),
            canChangeRoles: Boolean(listRes.currentUser.canChangeRoles),
            canChangeStatus: Boolean(listRes.currentUser.canChangeStatus),
          });
        }
        setListForbidden(false);
      } catch (listErr: any) {
        if (listErr?.response?.status === 403) {
          setListForbidden(true);
          setAccounts(meRes?.account ? [meRes.account] : []);
        } else {
          ErrorNotification(
            listErr?.response?.data?.message || "Failed to load admin accounts",
          );
        }
      }
    } catch (err: any) {
      ErrorNotification(
        err?.response?.data?.message || "Failed to load account profile",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((acc) => {
      const matchesSearch =
        !q ||
        acc.name.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        (acc.phone || "").toLowerCase().includes(q) ||
        acc.role.toLowerCase().includes(q);
      const matchesRole = roleFilter === "ALL" || acc.role === roleFilter;
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" ? acc.active : !acc.active);
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [accounts, search, roleFilter, statusFilter]);

  const openEditModal = (acc: InstituteAdminAccount) => {
    const isSelf = myAccount?._id === acc._id;
    setEditTarget(acc);
    setEditIsSelf(isSelf);
    setEditForm({
      name: acc.name || "",
      email: acc.email || "",
      phone: acc.phone || "",
      role: acc.role || "ADMIN",
      active: acc.active !== false,
      permissions:
        acc.role === "PRINCIPAL"
          ? acc.permissions?.length
            ? [...acc.permissions]
            : []
          : [...DEFAULT_PRINCIPAL_PERMS],
      newPassword: "",
      confirmPassword: "",
    });
    setEditErrors({});
  };

  const handleSaveEdit = async () => {
    if (!editTarget || saving) return;

    const errs: Record<string, string> = {};
    const trimmedName = editForm.name.trim();
    const trimmedEmail = editForm.email.trim().toLowerCase();

    if (!trimmedName) errs.name = "Full name is required.";
    if (!trimmedEmail) errs.email = "Email address is required.";
    else if (!EMAIL_REGEX.test(trimmedEmail))
      errs.email = "Please enter a valid email address.";

    if (editForm.newPassword || editForm.confirmPassword) {
      if (!editForm.newPassword) {
        errs.newPassword = "Please enter a new password.";
      } else if (
        editForm.newPassword.length < MIN_PASSWORD_LENGTH ||
        !editForm.newPassword.trim()
      ) {
        errs.newPassword = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
      }
      if (!editForm.confirmPassword) {
        errs.confirmPassword = "Please confirm your new password.";
      } else if (editForm.newPassword !== editForm.confirmPassword) {
        errs.confirmPassword = "Passwords do not match.";
      }
    }

    if (Object.keys(errs).length > 0) {
      setEditErrors(errs);
      return;
    }

    setEditErrors({});
    setSaving(true);
    try {
      let res: any;
      if (editIsSelf && !permissionsInfo.canManageOthers) {
        res = await UpdateMyAdminProfile({
          name: trimmedName,
          email: trimmedEmail,
          phone: editForm.phone.trim(),
          ...(editForm.newPassword ? { newPassword: editForm.newPassword } : {}),
        });
      } else if (editIsSelf) {
        res = await UpdateMyAdminProfile({
          name: trimmedName,
          email: trimmedEmail,
          phone: editForm.phone.trim(),
          ...(editForm.newPassword ? { newPassword: editForm.newPassword } : {}),
        });
      } else {
        const payload: any = {
          name: trimmedName,
          email: trimmedEmail,
          phone: editForm.phone.trim(),
          active: editForm.active,
        };
        if (editForm.newPassword) {
          payload.newPassword = editForm.newPassword;
        }
        if (
          permissionsInfo.canChangeRoles &&
          editTarget.accountSource === "ADMIN" &&
          editTarget.role !== "ACADEMY_OWNER"
        ) {
          payload.role = editForm.role;
          if (editForm.role === "PRINCIPAL") {
            payload.permissions = editForm.permissions;
          }
        }
        res = await UpdateInstituteAdminAccount(editTarget._id, payload);
      }

      if (res?.token) {
        SaveUserToken(res.token);
      }
      if (editIsSelf && res?.account) {
        dispatch(
          setAdminDetails({
            _id: res.account._id,
            name: res.account.name,
            phone: res.account.phone || "",
            institute: res.account.instituteId,
            email: res.account.email,
            role: res.account.role,
            permissions: res.account.permissions || [],
          }),
        );
      }

      SuccessNotification("Account updated successfully!");
      setEditTarget(null);
      await fetchAll();
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Failed to update account.";
      setEditErrors({ api: msg });
      ErrorNotification(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAccount = async () => {
    if (saving) return;
    const errs: Record<string, string> = {};
    const trimmedName = createForm.name.trim();
    const trimmedEmail = createForm.email.trim().toLowerCase();

    if (!trimmedName) errs.name = "Full name is required.";
    if (!trimmedEmail) errs.email = "Email address is required.";
    else if (!EMAIL_REGEX.test(trimmedEmail))
      errs.email = "Please enter a valid email address.";

    if (!createForm.password) {
      errs.password = "Password is required.";
    } else if (
      createForm.password.length < MIN_PASSWORD_LENGTH ||
      !createForm.password.trim()
    ) {
      errs.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
    }
    if (createForm.password !== createForm.confirmPassword) {
      errs.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(errs).length > 0) {
      setCreateErrors(errs);
      return;
    }

    setCreateErrors({});
    setSaving(true);
    try {
      await CreateInstituteAdminAccount({
        name: trimmedName,
        email: trimmedEmail,
        phone: createForm.phone.trim(),
        password: createForm.password,
        role: createForm.role,
        permissions:
          createForm.role === "PRINCIPAL" ? createForm.permissions : [],
      });
      SuccessNotification(`${createForm.role} account created successfully!`);
      setCreateOpen(false);
      setCreateForm({
        name: "",
        email: "",
        phone: "",
        role: "ADMIN",
        permissions: [...DEFAULT_PRINCIPAL_PERMS],
        password: "",
        confirmPassword: "",
      });
      await fetchAll();
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Failed to create account.";
      setCreateErrors({ api: msg });
      ErrorNotification(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmToggleStatus = async () => {
    if (!statusTarget || saving) return;
    setSaving(true);
    try {
      const nextActive = !statusTarget.active;
      await UpdateInstituteAdminStatus(statusTarget._id, nextActive);
      SuccessNotification(
        `Account ${nextActive ? "activated" : "deactivated"} successfully!`,
      );
      setStatusTarget(null);
      await fetchAll();
    } catch (err: any) {
      ErrorNotification(
        err?.response?.data?.message || "Failed to update account status.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeleteAccount = async () => {
    if (!deleteTarget || saving) return;
    setSaving(true);
    try {
      await DeleteInstituteAdminAccount(deleteTarget._id);
      SuccessNotification(`Account for ${deleteTarget.name} removed successfully!`);
      setDeleteTarget(null);
      await fetchAll();
    } catch (err: any) {
      ErrorNotification(
        err?.response?.data?.message || "Failed to remove account.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack gap="lg" w="95%" mx="auto" py={16} style={{ position: "relative" }}>
      <LoadingOverlay visible={loading} />

      {/* Header Banner */}
      <Box
        p={22}
        style={{
          borderRadius: "16px",
          background: "#EEF3FF",
          border: "1px solid #DCE7FF",
        }}
      >
        <Flex
          justify="space-between"
          align={{ base: "flex-start", sm: "center" }}
          direction={{ base: "column", sm: "row" }}
          gap={14}
        >
          <Flex align="center" gap={14}>
            <Flex
              align="center"
              justify="center"
              style={{
                width: 48,
                height: 48,
                borderRadius: "12px",
                background: "#FFFFFF",
                flexShrink: 0,
              }}
            >
              <IconShieldCheck size={24} color="#2F6FED" />
            </Flex>
            <Stack gap={2}>
              <Text fz={22} fw={700} c="#1B2559">
                Admin Account Management
              </Text>
              <Text fz={13} c="#5B6B8C">
                Manage institute administrators, Principal academic access, and your own profile.
              </Text>
            </Stack>
          </Flex>

          <Group gap="sm">
            {myAccount && (
              <Button
                variant="outline"
                color="blue"
                radius="md"
                leftSection={<IconUserCheck size={16} />}
                onClick={() => openEditModal(myAccount)}
              >
                Edit My Profile
              </Button>
            )}
            {permissionsInfo.canManageOthers && (
              <Button
                color="blue"
                radius="md"
                leftSection={<IconPlus size={16} />}
                onClick={() => {
                  setCreateErrors({});
                  setCreateOpen(true);
                }}
              >
                Add Admin / Principal
              </Button>
            )}
          </Group>
        </Flex>
      </Box>

      {/* Current User Profile Card */}
      {myAccount && (
        <Card
          radius="16px"
          p="lg"
          style={{
            border: "1px solid #E2E8F0",
            boxShadow: "0px 4px 16px rgba(15, 23, 42, 0.04)",
          }}
        >
          <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
            <Stack gap={4}>
              <Group gap="xs">
                <Text fw={700} fz={16} c="#1B2559">
                  {myAccount.name}
                </Text>
                <Badge color={ROLE_COLORS[myAccount.role] || "blue"} variant="light">
                  {myAccount.role}
                </Badge>
                <Badge color="green" variant="dot">
                  Signed In (You)
                </Badge>
              </Group>
              <Text fz={13} c="#64748B">
                {myAccount.email} {myAccount.phone ? `• ${myAccount.phone}` : ""}
              </Text>
            </Stack>
            <Text fz={12} c="#64748B">
              Last Login: {formatDateTime(myAccount.lastLoginAt)}
            </Text>
          </Flex>
        </Card>
      )}

      {/* Search & Filter Controls */}
      {!listForbidden && (
        <Card
          radius="16px"
          p="md"
          style={{
            border: "1px solid #F1F4F9",
            boxShadow: "0px 6px 20px rgba(15, 23, 42, 0.04)",
          }}
        >
          <Flex gap="md" wrap="wrap" mb="md" align="flex-end">
            <TextInput
              placeholder="Search by name, email, or phone..."
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              style={{ flex: "1 1 240px" }}
            />
            <Select
              label="Role"
              value={roleFilter}
              onChange={(v) => setRoleFilter(v || "ALL")}
              data={[
                { value: "ALL", label: "All Roles" },
                { value: "ACADEMY_OWNER", label: "Academy Owner" },
                { value: "ADMIN", label: "Admin" },
                { value: "BRANCH_ADMIN", label: "Branch Admin" },
                { value: "SUB_ADMIN", label: "Sub Admin" },
                { value: "PRINCIPAL", label: "Principal" },
                { value: "USER", label: "Staff User" },
              ]}
              w={180}
            />
            <Select
              label="Status"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v || "ALL")}
              data={[
                { value: "ALL", label: "All Statuses" },
                { value: "ACTIVE", label: "Active" },
                { value: "INACTIVE", label: "Inactive" },
              ]}
              w={150}
            />
          </Flex>

          <Box style={{ overflowX: "auto" }}>
            <Table verticalSpacing="md" horizontalSpacing="md" miw={820}>
              <Table.Thead bg="#F7F9FC">
                <Table.Tr>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Phone</Table.Th>
                  <Table.Th>Role</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Created</Table.Th>
                  <Table.Th>Last Login</Table.Th>
                  <Table.Th ta="right">Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {filteredAccounts.length === 0 ? (
                  <Table.Tr>
                    <Table.Td colSpan={8}>
                      <Text ta="center" c="dimmed" py="lg">
                        No administrator accounts match your filters.
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                ) : (
                  filteredAccounts.map((acc) => {
                    const isSelf = myAccount?._id === acc._id;
                    const canEditThis =
                      isSelf ||
                      (permissionsInfo.canManageOthers &&
                        (acc.role !== "ACADEMY_OWNER" ||
                          myAccount?.role === "ACADEMY_OWNER"));
                    const canToggleStatus =
                      !isSelf &&
                      permissionsInfo.canChangeStatus &&
                      acc.role !== "ACADEMY_OWNER";

                    return (
                      <Table.Tr key={acc._id}>
                        <Table.Td>
                          <Group gap={6}>
                            <Text fw={600} fz={14} c="#1B2559">
                              {acc.name}
                            </Text>
                            {isSelf && (
                              <Badge size="xs" color="blue" variant="light">
                                You
                              </Badge>
                            )}
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Text fz={13} c="#475569">
                            {acc.email}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text fz={13} c="#475569">
                            {acc.phone || "—"}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge
                            color={ROLE_COLORS[acc.role] || "blue"}
                            variant="light"
                          >
                            {acc.role}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge
                            color={acc.active ? "green" : "red"}
                            variant="light"
                          >
                            {acc.active ? "Active" : "Inactive"}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Text fz={12} c="#64748B">
                            {formatDateTime(acc.createdAt)}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Text fz={12} c="#64748B">
                            {formatDateTime(acc.lastLoginAt)}
                          </Text>
                        </Table.Td>
                        <Table.Td ta="right">
                          <Menu shadow="md" width={190} position="bottom-end">
                            <Menu.Target>
                              <ActionIcon variant="subtle" color="gray">
                                <IconDotsVertical size={18} />
                              </ActionIcon>
                            </Menu.Target>
                            <Menu.Dropdown>
                              <Menu.Item
                                leftSection={<IconEye size={16} />}
                                onClick={() => setViewAccount(acc)}
                              >
                                View Details
                              </Menu.Item>
                              {canEditThis && (
                                <Menu.Item
                                  leftSection={<IconEdit size={16} />}
                                  onClick={() => openEditModal(acc)}
                                >
                                  {isSelf ? "Edit My Profile" : "Edit Account"}
                                </Menu.Item>
                              )}
                              {canToggleStatus && (
                                <Menu.Item
                                  color={acc.active ? "orange" : "green"}
                                  leftSection={<IconPower size={16} />}
                                  onClick={() => setStatusTarget(acc)}
                                >
                                  {acc.active ? "Deactivate" : "Activate"}
                                </Menu.Item>
                              )}
                              {canToggleStatus && (
                                <Menu.Item
                                  color="red"
                                  leftSection={<IconTrash size={16} />}
                                  onClick={() => setDeleteTarget(acc)}
                                >
                                  Remove Account
                                </Menu.Item>
                              )}
                            </Menu.Dropdown>
                          </Menu>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })
                )}
              </Table.Tbody>
            </Table>
          </Box>
        </Card>
      )}

      {/* Recent Audit Activity */}
      {!listForbidden && recentAudits.length > 0 && (
        <Card
          radius="16px"
          p="md"
          style={{ border: "1px solid #F1F4F9" }}
        >
          <Text fw={700} fz={15} c="#1B2559" mb="sm">
            Recent Account Security & Audit History
          </Text>
          <Stack gap={8}>
            {recentAudits.slice(0, 8).map((log) => (
              <Flex
                key={log._id}
                justify="space-between"
                align="center"
                p={8}
                style={{
                  borderRadius: "8px",
                  background: "#F8FAFC",
                  border: "1px solid #EEF2F6",
                }}
                wrap="wrap"
                gap={8}
              >
                <Text fz={13} c="#334155">
                  <strong>{log.actorName}</strong> ({log.actorRole}) —{" "}
                  {log.action}
                </Text>
                <Text fz={11} c="#64748B">
                  {formatDateTime(log.createdAt)}
                </Text>
              </Flex>
            ))}
          </Stack>
        </Card>
      )}

      {/* View Details Modal */}
      <Modal
        opened={Boolean(viewAccount)}
        onClose={() => setViewAccount(null)}
        title="Account Details"
        centered
        size="md"
        zIndex={1200}
      >
        {viewAccount && (
          <Stack gap="sm">
            <Group justify="space-between">
              <Text fw={700} fz={18} c="#1B2559">
                {viewAccount.name}
              </Text>
              <Badge color={ROLE_COLORS[viewAccount.role] || "blue"}>
                {viewAccount.role}
              </Badge>
            </Group>
            <Divider />
            <Text fz={14}>
              <strong>Email:</strong> {viewAccount.email}
            </Text>
            <Text fz={14}>
              <strong>Phone:</strong> {viewAccount.phone || "—"}
            </Text>
            <Text fz={14}>
              <strong>Status:</strong>{" "}
              {viewAccount.active ? "Active" : "Inactive"}
            </Text>
            <Text fz={14}>
              <strong>Created:</strong> {formatDateTime(viewAccount.createdAt)}
            </Text>
            <Text fz={14}>
              <strong>Last Login:</strong>{" "}
              {formatDateTime(viewAccount.lastLoginAt)}
            </Text>
            {viewAccount.role === "PRINCIPAL" && (
              <>
                <Divider label="Assigned Academic Permissions" />
                <Flex gap={6} wrap="wrap">
                  {(viewAccount.permissions || []).length === 0 ? (
                    <Text fz={13} c="dimmed">
                      No permissions granted.
                    </Text>
                  ) : (
                    viewAccount.permissions.map((perm) => (
                      <Badge key={perm} variant="light" color="teal">
                        {PERMISSION_LABELS[perm] || perm}
                      </Badge>
                    ))
                  )}
                </Flex>
              </>
            )}
          </Stack>
        )}
      </Modal>

      {/* Edit Account Modal */}
      <Modal
        opened={Boolean(editTarget)}
        onClose={() => !saving && setEditTarget(null)}
        title={editIsSelf ? "Edit My Profile" : "Edit Administrator Account"}
        centered
        size="lg"
        zIndex={1200}
      >
        <Stack gap="sm">
          <TextInput
            label="Full Name"
            placeholder="Enter full name"
            required
            value={editForm.name}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setEditForm((p) => ({ ...p, name: value }));
            }}
            error={editErrors.name}
          />
          <TextInput
            label="Email Address"
            type="email"
            placeholder="Enter email address"
            required
            value={editForm.email}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setEditForm((p) => ({ ...p, email: value }));
            }}
            error={editErrors.email}
          />
          <TextInput
            label="Phone Number"
            placeholder="Enter phone number"
            value={editForm.phone}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setEditForm((p) => ({ ...p, phone: value }));
            }}
          />

          {!editIsSelf &&
            permissionsInfo.canChangeRoles &&
            editTarget?.accountSource === "ADMIN" &&
            editTarget?.role !== "ACADEMY_OWNER" && (
              <Select
                label="Role"
                value={editForm.role}
                comboboxProps={{ withinPortal: true, zIndex: 1300 }}
                onChange={(val) =>
                  setEditForm((p) => ({
                    ...p,
                    role: val || "ADMIN",
                    permissions:
                      val === "PRINCIPAL" && p.permissions.length === 0
                        ? [...DEFAULT_PRINCIPAL_PERMS]
                        : p.permissions,
                  }))
                }
                data={[
                  { value: "ADMIN", label: "Admin (Full School Access)" },
                  { value: "SUB_ADMIN", label: "Sub Admin (Limited Admin)" },
                  {
                    value: "PRINCIPAL",
                    label: "Principal (Academic Only)",
                  },
                ]}
              />
            )}

          {!editIsSelf &&
            permissionsInfo.canChangeRoles &&
            editForm.role === "PRINCIPAL" && (
              <Box
                p="sm"
                style={{
                  background: "#F8FAFC",
                  borderRadius: "10px",
                  border: "1px solid #E2E8F0",
                }}
              >
                <Text fw={600} fz={13} mb={8} c="#1B2559">
                  Principal Academic Permissions
                </Text>
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={8}>
                  {availablePermissions.map((perm) => (
                    <Checkbox
                      key={perm}
                      label={PERMISSION_LABELS[perm] || perm}
                      checked={editForm.permissions.includes(perm)}
                      onChange={(e) => {
                        const checked = e.currentTarget.checked;
                        setEditForm((p) => ({
                          ...p,
                          permissions: checked
                            ? [...p.permissions, perm]
                            : p.permissions.filter((x) => x !== perm),
                        }));
                      }}
                    />
                  ))}
                </SimpleGrid>
              </Box>
            )}

          {!editIsSelf &&
            permissionsInfo.canChangeStatus &&
            editTarget?.role !== "ACADEMY_OWNER" && (
              <Switch
                mt={4}
                label="Account Active"
                checked={editForm.active}
                onChange={(e) =>
                  setEditForm((p) => ({
                    ...p,
                    active: e.currentTarget.checked,
                  }))
                }
              />
            )}

          <Divider label="Change Password (Optional)" mt={6} />
          <PasswordInput
            label="New Password"
            placeholder="Leave blank to keep current password"
            autoComplete="new-password"
            value={editForm.newPassword}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setEditForm((p) => ({ ...p, newPassword: value }));
            }}
            error={editErrors.newPassword}
          />
          <PasswordInput
            label="Confirm New Password"
            placeholder="Re-enter new password"
            autoComplete="new-password"
            value={editForm.confirmPassword}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setEditForm((p) => ({ ...p, confirmPassword: value }));
            }}
            error={editErrors.confirmPassword}
            required={editForm.newPassword.length > 0}
          />

          {editErrors.api && (
            <Text c="red" fz="xs">
              {editErrors.api}
            </Text>
          )}

          <Group justify="flex-end" mt="md">
            <Button
              variant="default"
              onClick={() => setEditTarget(null)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              color="blue"
              onClick={handleSaveEdit}
              loading={saving}
              disabled={saving}
            >
              Save Changes
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* Create Account Modal */}
      <Modal
        opened={createOpen}
        onClose={() => !saving && setCreateOpen(false)}
        title="Add Administrator / Principal Account"
        centered
        size="lg"
        zIndex={1200}
      >
        <Stack gap="sm">
          <TextInput
            label="Full Name"
            placeholder="Enter full name"
            required
            value={createForm.name}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setCreateForm((p) => ({ ...p, name: value }));
            }}
            error={createErrors.name}
          />
          <TextInput
            label="Email Address"
            type="email"
            placeholder="Enter email address"
            required
            value={createForm.email}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setCreateForm((p) => ({ ...p, email: value }));
            }}
            error={createErrors.email}
          />
          <TextInput
            label="Phone Number"
            placeholder="Enter phone number"
            value={createForm.phone}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setCreateForm((p) => ({ ...p, phone: value }));
            }}
          />
          <Select
            label="Role"
            value={createForm.role}
            comboboxProps={{ withinPortal: true, zIndex: 1300 }}
            onChange={(val) =>
              setCreateForm((p) => ({ ...p, role: val || "ADMIN" }))
            }
            data={[
              { value: "ADMIN", label: "Admin (Full Institute Access)" },
              { value: "SUB_ADMIN", label: "Sub Admin (Operational Access)" },
              {
                value: "PRINCIPAL",
                label: "Principal (Academic Only Dashboard)",
              },
              { value: "USER", label: "Staff User" },
            ]}
          />

          {createForm.role === "PRINCIPAL" && (
            <Box
              p="sm"
              style={{
                background: "#F8FAFC",
                borderRadius: "10px",
                border: "1px solid #E2E8F0",
              }}
            >
              <Text fw={600} fz={13} mb={8} c="#1B2559">
                Principal Academic Permissions
              </Text>
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={8}>
                {availablePermissions.map((perm) => (
                  <Checkbox
                    key={perm}
                    label={PERMISSION_LABELS[perm] || perm}
                    checked={createForm.permissions.includes(perm)}
                    onChange={(e) => {
                      const checked = e.currentTarget.checked;
                      setCreateForm((p) => ({
                        ...p,
                        permissions: checked
                          ? [...p.permissions, perm]
                          : p.permissions.filter((x) => x !== perm),
                      }));
                    }}
                  />
                ))}
              </SimpleGrid>
            </Box>
          )}

          <PasswordInput
            label="Password"
            placeholder="Minimum 6 characters"
            autoComplete="new-password"
            required
            value={createForm.password}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setCreateForm((p) => ({ ...p, password: value }));
            }}
            error={createErrors.password}
          />
          <PasswordInput
            label="Confirm Password"
            placeholder="Re-enter password"
            autoComplete="new-password"
            required
            value={createForm.confirmPassword}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setCreateForm((p) => ({ ...p, confirmPassword: value }));
            }}
            error={createErrors.confirmPassword}
          />

          {createErrors.api && (
            <Text c="red" fz="xs">
              {createErrors.api}
            </Text>
          )}

          <Group justify="flex-end" mt="md">
            <Button
              variant="default"
              onClick={() => setCreateOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              color="blue"
              onClick={handleCreateAccount}
              loading={saving}
              disabled={saving}
            >
              Create Account
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* Activate / Deactivate Confirmation Modal */}
      <Modal
        opened={Boolean(statusTarget)}
        onClose={() => !saving && setStatusTarget(null)}
        title={statusTarget?.active ? "Deactivate Account" : "Activate Account"}
        centered
        zIndex={1200}
      >
        {statusTarget && (
          <Stack gap="md">
            <Text fz={14}>
              Are you sure you want to{" "}
              <strong>
                {statusTarget.active ? "deactivate" : "activate"}
              </strong>{" "}
              the account for <strong>{statusTarget.name}</strong> (
              {statusTarget.role})?
              {statusTarget.active
                ? " Deactivating will invalidate their active sessions immediately."
                : ""}
            </Text>
            <Group justify="flex-end">
              <Button
                variant="default"
                onClick={() => setStatusTarget(null)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                color={statusTarget.active ? "red" : "green"}
                onClick={handleConfirmToggleStatus}
                loading={saving}
                disabled={saving}
              >
                {statusTarget.active ? "Deactivate" : "Activate"}
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>

      {/* Delete / Remove Account Confirmation Modal */}
      <Modal
        opened={Boolean(deleteTarget)}
        onClose={() => !saving && setDeleteTarget(null)}
        title="Remove Account"
        centered
        zIndex={1200}
      >
        {deleteTarget && (
          <Stack gap="md">
            <Text fz={14}>
              Are you sure you want to remove{" "}
              <strong>{deleteTarget.name}</strong>
              {deleteTarget.email ? ` (${deleteTarget.email})` : ""} — role{" "}
              <strong>{deleteTarget.role}</strong>?
            </Text>
            <Text fz={12} c="dimmed">
              This immediately revokes login access and invalidates active
              sessions, excludes the account from active lists, and preserves all
              historical audit, academic, and financial records.
            </Text>
            <Group justify="flex-end">
              <Button
                variant="default"
                onClick={() => setDeleteTarget(null)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                color="red"
                onClick={handleConfirmDeleteAccount}
                loading={saving}
                disabled={saving}
              >
                Remove Account
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </Stack>
  );
}
