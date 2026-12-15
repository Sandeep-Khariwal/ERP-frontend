"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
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
  Tabs,
  Text,
  Textarea,
  TextInput,
} from "@mantine/core";
import {
  IconBuilding,
  IconCertificate,
  IconExternalLink,
  IconPlus,
  IconQrcode,
} from "@tabler/icons-react";
import {
  GenerateBranchCertificate,
  GetFranchiseOverview,
  RequestBranchCreation,
} from "@/axios/franchise/franchiseApi";
import {
  ErrorNotification,
  SuccessNotification,
} from "@/app/helperFunction/Notification";

const APPROVAL_COLORS: Record<string, string> = {
  ACTIVE: "green",
  PENDING_APPROVAL: "yellow",
  SUSPENDED: "orange",
  REJECTED: "red",
};

const DOC_STATUS_COLORS: Record<string, string> = {
  VERIFIED: "green",
  PENDING_VERIFICATION: "yellow",
  DRAFT: "gray",
  REJECTED: "red",
  REVOKED: "dark",
};

export default function FranchiseManagementPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const shouldAutoOpenCreate = searchParams?.get("createFranchise") === "1";
  const hasAutoOpenedCreateRef = useRef(false);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<any>(null);

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [branchForm, setBranchForm] = useState({
    branchName: "",
    branchCode: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    academicSession: "2026-27",
    instituteType: "FRANCHISE" as "FRANCHISE" | "BRANCH",
    franchiseRelationshipType: "FRANCHISE",
    franchiseAgreementRef: "",
    adminName: "",
    adminEmail: "",
    adminPhone: "",
    adminPassword: "",
  });

  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certForm, setCertForm] = useState({
    studentId: "",
    certificateTitle: "Course Completion Certificate",
    session: "2025-26",
    remarks: "",
  });

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const res = await GetFranchiseOverview();
      setData(res);
      if (
        shouldAutoOpenCreate &&
        !hasAutoOpenedCreateRef.current &&
        res?.canCreateFranchise
      ) {
        hasAutoOpenedCreateRef.current = true;
        setBranchModalOpen(true);
        const nextParams = new URLSearchParams(searchParams?.toString());
        nextParams.delete("createFranchise");
        router.replace(`${pathname}?${nextParams.toString()}`);
      }
    } catch (err: any) {
      ErrorNotification(
        err?.response?.data?.message || "Failed to load franchise overview.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleRequestBranch = async () => {
    if (saving) return;
    if (
      !branchForm.branchName.trim() ||
      !branchForm.branchCode.trim() ||
      !branchForm.email.trim() ||
      !branchForm.adminName.trim() ||
      !branchForm.adminEmail.trim() ||
      !branchForm.adminPassword
    ) {
      ErrorNotification("Please fill in all required branch and admin fields.");
      return;
    }
    setSaving(true);
    try {
      const res = await RequestBranchCreation({
        ...branchForm,
        instituteName: branchForm.branchName,
        franchiseCode: branchForm.branchCode,
      });
      SuccessNotification(
        res?.message || "Franchise institute submitted for Super Admin approval.",
      );
      setBranchModalOpen(false);
      setBranchForm({
        branchName: "",
        branchCode: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        academicSession: "2026-27",
        instituteType: "FRANCHISE",
        franchiseRelationshipType: "FRANCHISE",
        franchiseAgreementRef: "",
        adminName: "",
        adminEmail: "",
        adminPhone: "",
        adminPassword: "",
      });
      await fetchOverview();
    } catch (err: any) {
      ErrorNotification(
        err?.response?.data?.message || "Failed to submit branch request.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateCertificate = async () => {
    if (saving) return;
    if (!certForm.studentId || !certForm.certificateTitle.trim() || !certForm.session.trim()) {
      ErrorNotification("Student, certificate title, and session are required.");
      return;
    }
    setSaving(true);
    try {
      const res = await GenerateBranchCertificate(certForm);
      SuccessNotification(
        res?.message || "Certificate generated and submitted for verification.",
      );
      setCertModalOpen(false);
      await fetchOverview();
    } catch (err: any) {
      ErrorNotification(
        err?.response?.data?.message || "Failed to generate certificate.",
      );
    } finally {
      setSaving(false);
    }
  };

  const isParentAcademy = Boolean(data?.isParentAcademy);
  const canCreateFranchise = Boolean(data?.canCreateFranchise);
  const branches = data?.branches || [];
  const documents = data?.documents || [];
  const students = data?.students || [];

  return (
    <Stack gap="lg" w="95%" mx="auto" py={16} style={{ position: "relative" }}>
      <LoadingOverlay visible={loading} />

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
          gap={12}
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
              }}
            >
              <IconBuilding size={24} color="#2F6FED" />
            </Flex>
            <Stack gap={2}>
              <Group gap="xs">
                <Text fz={22} fw={700} c="#1B2559">
                  Franchise, Branches & Verification
                </Text>
                <Badge color="blue" variant="light">
                  {data?.institute?.instituteType || "SCHOOL"}
                </Badge>
              </Group>
              <Text fz={13} c="#5B6B8C">
                {data?.parentAcademy
                  ? `Branch under Parent Academy: ${data.parentAcademy.name} (${data.institute?.branchCode || ""})`
                  : "Manage branches and track central certificate & marksheet verification status."}
              </Text>
            </Stack>
          </Flex>

          <Group gap="sm">
            <Button
              variant="outline"
              leftSection={<IconCertificate size={16} />}
              onClick={() => setCertModalOpen(true)}
            >
              Issue Certificate
            </Button>
            {canCreateFranchise && (
              <Button
                leftSection={<IconPlus size={16} />}
                onClick={() => setBranchModalOpen(true)}
              >
                Create Franchise Institute
              </Button>
            )}
          </Group>
        </Flex>
      </Box>

      {data &&
        !canCreateFranchise &&
        !Boolean(data?.parentAcademy) &&
        !["BRANCH", "FRANCHISE"].includes(
          String(data?.institute?.instituteType || "").toUpperCase(),
        ) && (
          <Alert color="yellow" variant="light" title="Franchise Creation Not Enabled">
            This institute does not currently have Super Admin permission to create
            new franchise institutes. Ask the ShikshaPay Super Admin to enable
            franchise / parent academy rights (allowBranchCreation) for your
            institute; once enabled, the &ldquo;+ Create Franchise Institute&rdquo;
            button will appear here and on your dashboard.
          </Alert>
        )}

      {isParentAcademy && (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
          <Card radius="16px" p="md" withBorder>
            <Text fz={12} c="#64748B" fw={600}>
              TOTAL BRANCHES
            </Text>
            <Text fz={28} fw={800} c="#1B2559">
              {branches.length}
            </Text>
          </Card>
          <Card radius="16px" p="md" withBorder>
            <Text fz={12} c="#64748B" fw={600}>
              ACTIVE BRANCHES
            </Text>
            <Text fz={28} fw={800} c="#16A34A">
              {branches.filter((b: any) => b.approvalStatus === "ACTIVE").length}
            </Text>
          </Card>
          <Card radius="16px" p="md" withBorder>
            <Text fz={12} c="#64748B" fw={600}>
              PENDING APPROVAL
            </Text>
            <Text fz={28} fw={800} c="#D97706">
              {
                branches.filter(
                  (b: any) => b.approvalStatus === "PENDING_APPROVAL",
                ).length
              }
            </Text>
          </Card>
          <Card radius="16px" p="md" withBorder>
            <Text fz={12} c="#64748B" fw={600}>
              BRANCH NETWORK STUDENTS
            </Text>
            <Text fz={28} fw={800} c="#2F6FED">
              {branches.reduce(
                (sum: number, b: any) => sum + (b.studentCount || 0),
                0,
              )}
            </Text>
          </Card>
        </SimpleGrid>
      )}

      <Tabs defaultValue={isParentAcademy ? "branches" : "documents"}>
        <Tabs.List>
          {isParentAcademy && (
            <Tabs.Tab value="branches">Branches ({branches.length})</Tabs.Tab>
          )}
          <Tabs.Tab value="documents">
            Certificates & Marksheets Verification ({documents.length})
          </Tabs.Tab>
        </Tabs.List>

        {isParentAcademy && (
          <Tabs.Panel value="branches" pt="md">
            <Card radius="16px" p="md" withBorder>
              <Box style={{ overflowX: "auto" }}>
                <Table verticalSpacing="md" miw={760}>
                  <Table.Thead bg="#F7F9FC">
                    <Table.Tr>
                      <Table.Th>Branch Name</Table.Th>
                      <Table.Th>Code</Table.Th>
                      <Table.Th>Status</Table.Th>
                      <Table.Th>Students</Table.Th>
                      <Table.Th>Teachers</Table.Th>
                      <Table.Th>Batches</Table.Th>
                      <Table.Th>Verified Docs</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {branches.length === 0 ? (
                      <Table.Tr>
                        <Table.Td colSpan={7}>
                          <Text ta="center" c="dimmed" py="lg">
                            No branches registered under this academy yet.
                          </Text>
                        </Table.Td>
                      </Table.Tr>
                    ) : (
                      branches.map((b: any) => (
                        <Table.Tr key={b._id}>
                          <Table.Td>
                            <Text fw={600}>{b.name}</Text>
                            <Text fz={12} c="dimmed">
                              {b.email}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Badge variant="outline">{b.branchCode || "—"}</Badge>
                          </Table.Td>
                          <Table.Td>
                            <Badge
                              color={
                                APPROVAL_COLORS[b.approvalStatus] || "gray"
                              }
                            >
                              {b.approvalStatus}
                            </Badge>
                            {b.approvalStatus === "REJECTED" && b.rejectionReason && (
                              <Text fz={11} c="red" mt={4}>
                                Reason: {b.rejectionReason}
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>{b.studentCount ?? "Restricted"}</Table.Td>
                          <Table.Td>{b.teacherCount ?? "Restricted"}</Table.Td>
                          <Table.Td>{b.batchCount ?? "Restricted"}</Table.Td>
                          <Table.Td>
                            {b.verifiedDocsCount ?? 0} verified /{" "}
                            {b.pendingDocsCount ?? 0} pending
                          </Table.Td>
                        </Table.Tr>
                      ))
                    )}
                  </Table.Tbody>
                </Table>
              </Box>
            </Card>
          </Tabs.Panel>
        )}

        <Tabs.Panel value="documents" pt="md">
          <Card radius="16px" p="md" withBorder>
            <Box style={{ overflowX: "auto" }}>
              <Table verticalSpacing="md" miw={780}>
                <Table.Thead bg="#F7F9FC">
                  <Table.Tr>
                    <Table.Th>Verification No</Table.Th>
                    <Table.Th>Type</Table.Th>
                    <Table.Th>Title</Table.Th>
                    <Table.Th>Student</Table.Th>
                    <Table.Th>Session</Table.Th>
                    <Table.Th>Central Status</Table.Th>
                    <Table.Th>Verification Link</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {documents.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={7}>
                        <Text ta="center" c="dimmed" py="lg">
                          No marksheets or certificates submitted yet.
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    documents.map((doc: any) => (
                      <Table.Tr key={doc._id}>
                        <Table.Td fw={600}>{doc.verificationNumber}</Table.Td>
                        <Table.Td>
                          <Badge variant="light">{doc.documentType}</Badge>
                        </Table.Td>
                        <Table.Td>{doc.certificateTitle}</Table.Td>
                        <Table.Td>{doc.studentName}</Table.Td>
                        <Table.Td>{doc.session || "—"}</Table.Td>
                        <Table.Td>
                          <Badge
                            color={
                              DOC_STATUS_COLORS[doc.verificationStatus] ||
                              "gray"
                            }
                          >
                            {doc.verificationStatus}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Button
                            size="xs"
                            variant="light"
                            component="a"
                            href={`/verify/${doc.verificationId}`}
                            target="_blank"
                            leftSection={<IconQrcode size={14} />}
                            rightSection={<IconExternalLink size={12} />}
                          >
                            Verify Page
                          </Button>
                        </Table.Td>
                      </Table.Tr>
                    ))
                  )}
                </Table.Tbody>
              </Table>
            </Box>
          </Card>
        </Tabs.Panel>
      </Tabs>

      {/* Create Franchise Institute Modal */}
      <Modal
        opened={branchModalOpen}
        onClose={() => !saving && setBranchModalOpen(false)}
        title="Create Franchise Institute"
        centered
        size="lg"
        zIndex={1200}
      >
        <Stack gap="sm">
          <Text fz={12} c="dimmed">
            Creates an independent tenant institute permanently linked to your parent academy. It remains in PENDING_APPROVAL until approved by ShikshaPay Super Admin.
          </Text>

          <Divider label="1. Institute Information" />
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput
              label="Franchise / Institute Name"
              placeholder="e.g. Apex Academy South Campus"
              required
              value={branchForm.branchName}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, branchName: value }));
              }}
            />
            <TextInput
              label="Branch / Franchise Code"
              placeholder="e.g. APX-SOUTH-01"
              required
              value={branchForm.branchCode}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, branchCode: value }));
              }}
            />
            <TextInput
              label="Official Email"
              type="email"
              required
              value={branchForm.email}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, email: value }));
              }}
            />
            <TextInput
              label="Phone Number"
              value={branchForm.phone}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, phone: value }));
              }}
            />
            <TextInput
              label="City"
              placeholder="e.g. Jaipur"
              value={branchForm.city}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, city: value }));
              }}
            />
            <TextInput
              label="State"
              placeholder="e.g. Rajasthan"
              value={branchForm.state}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, state: value }));
              }}
            />
          </SimpleGrid>
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput
              label="Complete Address"
              value={branchForm.address}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, address: value }));
              }}
            />
            <TextInput
              label="Academic Session"
              placeholder="e.g. 2026-27"
              value={branchForm.academicSession}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, academicSession: value }));
              }}
            />
            <Select
              label="Institute Type"
              value={branchForm.instituteType}
              onChange={(v) =>
                setBranchForm((p) => ({
                  ...p,
                  instituteType: (v as "FRANCHISE" | "BRANCH") || "FRANCHISE",
                }))
              }
              data={[
                { value: "FRANCHISE", label: "Franchise Institute (Independent Tenant)" },
                { value: "BRANCH", label: "Study Centre / Branch (Independent Tenant)" },
              ]}
            />
          </SimpleGrid>

          <Divider label="2. Parent Relationship (Locked to Authenticated Academy)" />
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput
              label="Parent Academy Name"
              value={data?.institute?.name || ""}
              readOnly
              disabled
            />
            <TextInput
              label="Parent Institute ID"
              value={data?.institute?._id || ""}
              readOnly
              disabled
            />
            <Select
              label="Franchise Relationship Type"
              value={branchForm.franchiseRelationshipType}
              onChange={(v) =>
                setBranchForm((p) => ({
                  ...p,
                  franchiseRelationshipType: v || "FRANCHISE",
                }))
              }
              data={[
                { value: "FRANCHISE", label: "Authorized Franchise" },
                { value: "STUDY_CENTRE", label: "Study Centre" },
                { value: "REGIONAL_BRANCH", label: "Regional Branch" },
              ]}
            />
            <TextInput
              label="Purchase / Agreement Reference"
              placeholder="e.g. AGR-2026-042"
              value={branchForm.franchiseAgreementRef}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, franchiseAgreementRef: value }));
              }}
            />
          </SimpleGrid>

          <Divider label="3. Franchise Owner / Administrator Credentials" />
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput
              label="Administrator Full Name"
              required
              value={branchForm.adminName}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, adminName: value }));
              }}
            />
            <TextInput
              label="Administrator Email"
              type="email"
              required
              value={branchForm.adminEmail}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, adminEmail: value }));
              }}
            />
            <TextInput
              label="Administrator Phone"
              value={branchForm.adminPhone}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, adminPhone: value }));
              }}
            />
            <PasswordInput
              label="Initial Login Password"
              required
              value={branchForm.adminPassword}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setBranchForm((p) => ({ ...p, adminPassword: value }));
              }}
            />
          </SimpleGrid>
          <Group justify="flex-end" mt="md">
            <Button
              variant="default"
              onClick={() => setBranchModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRequestBranch}
              loading={saving}
              disabled={saving}
            >
              Submit Franchise Institute
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* Issue Certificate Modal */}
      <Modal
        opened={certModalOpen}
        onClose={() => !saving && setCertModalOpen(false)}
        title="Generate Student Certificate"
        centered
        zIndex={1200}
      >
        <Stack gap="sm">
          <Text fz={12} c="dimmed">
            Generated certificates are marked PENDING_VERIFICATION until verified by ShikshaPay Super Admin.
          </Text>
          <Select
            label="Select Student"
            required
            searchable
            comboboxProps={{ withinPortal: true, zIndex: 1300 }}
            value={certForm.studentId}
            onChange={(v) =>
              setCertForm((p) => ({ ...p, studentId: v || "" }))
            }
            data={students.map((st: any) => ({
              value: st._id,
              label: `${st.name} (${st.enrollmentNo || st.rollNumber || st._id})`,
            }))}
          />
          <TextInput
            label="Certificate Title"
            required
            value={certForm.certificateTitle}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setCertForm((p) => ({ ...p, certificateTitle: value }));
            }}
          />
          <TextInput
            label="Academic Session"
            placeholder="e.g. 2025-26"
            required
            value={certForm.session}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setCertForm((p) => ({ ...p, session: value }));
            }}
          />
          <Textarea
            label="Remarks / Honors (Optional)"
            value={certForm.remarks}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setCertForm((p) => ({ ...p, remarks: value }));
            }}
          />
          <Group justify="flex-end" mt="md">
            <Button
              variant="default"
              onClick={() => setCertModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleGenerateCertificate}
              loading={saving}
              disabled={saving}
            >
              Generate & Submit
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
