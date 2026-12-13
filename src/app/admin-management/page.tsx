"use client";

import React, { useEffect, useState } from "react";
import { Box, Button, Flex, LoadingOverlay, Stack } from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { Notifications } from "@mantine/notifications";
import AdminManagementPage from "@/app/components/institute/AdminManagementPage";
import { GetAccountByToken } from "@/axios/institute/instituteSlice";
import { useAppDispatch } from "@/app/redux/redux.hooks";
import { setAdminDetails } from "@/app/redux/slices/adminSlice";
import { setDetails } from "@/app/redux/slices/instituteSlice";

export default function AdminManagementRoutePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [checking, setChecking] = useState(true);
  const [dashboardPath, setDashboardPath] = useState("/");

  useEffect(() => {
    GetAccountByToken()
      .then((res: any) => {
        const { data, type } = res || {};
        if (data?.role === "PRINCIPAL") {
          router.replace("/principal-dashboard");
          return;
        }
        if (type === "admin" && data) {
          dispatch(
            setAdminDetails({
              _id: data._id,
              name: data.name,
              phone: data.phone || data.institute?.institutePhoneNumber || "",
              institute: data.institute?._id || "",
              email: data.email,
              role: data.role,
              permissions: data.permissions || [],
            }),
          );
          if (data.institute) {
            dispatch(
              setDetails({
                _id: data.institute._id,
                name: data.institute.name,
                phoneNumber: data.institute.institutePhoneNumber || "",
                address: data.institute.address || "",
                featureAccess: data.institute.accessFeatures,
                email: data.email,
                gst: data.institute.gst,
                isAcadmy: data.institute.isAcadmy,
                instituteType: data.institute.instituteType,
                parentInstituteId: data.institute.parentInstituteId,
                branchCode: data.institute.branchCode,
                approvalStatus: data.institute.approvalStatus,
              }),
            );
            setDashboardPath(
              `/institute/${data.institute._id}/${encodeURIComponent(data.institute.name)}`,
            );
          }
        } else if (type === "user" && data) {
          setDashboardPath(`/user/${data._id}/${encodeURIComponent(data.name)}`);
        } else {
          router.replace("/auth");
          return;
        }
        setChecking(false);
      })
      .catch(() => {
        router.replace("/auth");
      });
  }, []);

  if (checking) {
    return (
      <Box mih="100vh" style={{ position: "relative" }}>
        <LoadingOverlay visible />
      </Box>
    );
  }

  return (
    <Box
      mih="100vh"
      p="md"
      bg="linear-gradient(160deg, #F1EEFF 0%, #F7F9FC 22%, #F7F9FC 100%)"
    >
      <Notifications />
      <Stack w="95%" mx="auto" gap="sm">
        <Flex>
          <Button
            variant="subtle"
            leftSection={<IconArrowLeft size={16} />}
            onClick={() => router.push(dashboardPath)}
          >
            Back to Dashboard
          </Button>
        </Flex>
      </Stack>
      <AdminManagementPage />
    </Box>
  );
}
