"use client";

import {
  Box,
  Divider,
  Flex,
  Stack,
  Text,
  Textarea,
  TextInput,
  Transition,
} from "@mantine/core";
import { MdKeyboardArrowDown, MdOutlineDashboard } from "react-icons/md";
import { PiStudent } from "react-icons/pi";
import { AiOutlineLogout } from "react-icons/ai";
import { IoMdClose } from "react-icons/io";
import { FaBars } from "react-icons/fa";
import { useMediaQuery } from "@mantine/hooks";
import { LogOut } from "@/axios/LocalStorageUtility";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/app/redux/redux.hooks";
import { FaRupeeSign } from "react-icons/fa";
import { useEffect, useState } from "react";
import { TransportChargesUploadModal } from "./TransportChargesUploadModal";
import {
  FaArrowTrendUp,
  FaFacebook,
  FaUsers,
  FaWhatsapp,
} from "react-icons/fa6";

import { LiaBusAltSolid, LiaChalkboardTeacherSolid } from "react-icons/lia";
import { Tabs } from "@/enums";
import {
  ErrorNotification,
  SuccessNotification,
} from "@/app/helperFunction/Notification";
import { Notifications } from "@mantine/notifications";
import { saveToken } from "@/app/redux/slices/adminSlice";

import { FaMoneyBillWave } from "react-icons/fa";
import { MdOutlineAttachMoney } from "react-icons/md";
import { MdBusiness } from "react-icons/md";
import Image from "next/image";
import { Modal, Button } from "@mantine/core";
import { IoSettingsOutline } from "react-icons/io5";
import { LogoModal } from "./LogoModal";
import {
  UpdateGpsInfo,
  updateschooldetails,
  updateschoolGST,
} from "@/axios/institute/InstitutePutApi";
import { setDetails } from "@/app/redux/slices/instituteSlice";
import { MdOutlineImage } from "react-icons/md";
import { FaSignature } from "react-icons/fa";
import { CiMoneyCheck1 } from "react-icons/ci";

// import {
//   IconUsers,
//   IconPlugConnected,
//   IconLayoutDashboard,
//   IconMoon,
//   IconSun,
//   IconBuildingSkyscraper,
// } from "@tabler/icons-react";
import { TbPlugConnected } from "react-icons/tb";
import { SignatureModal } from "./signaturemodal";
import { AddEmailModal } from "./transport/AddEmail";
import { AddPaymentKeysModal } from "./AddPaymentKeys";
import { Switch } from "@mantine/core";
import { FaMoon } from "react-icons/fa6";
import { Receipt, Wallet, ShieldCheck, Building2 } from "lucide-react";
import { StampModal } from "./StampModal";

export const DesktopNavbar = (props: {
  isCollapsed: boolean;
  onClickCollapse: () => void;
  onSelectTab: (val: Tabs) => void;
  activeTab: Tabs; // ye add kri highlight ke liye
}) => {
  const isMd = useMediaQuery(`(max-width: 968px)`);
  const navigation = useRouter();
  const dispatch = useAppDispatch();
  const institute = useAppSelector(
    (state: any) => state.instituteSlice.instituteDetails,
  );

  const [openBusiness, setOpenBusiness] = useState(false);
  const [openMarketing, setOpenMarketing] = useState(false);
  const hovered = !props.isCollapsed;
  const [settingsOpened, setSettingsOpened] = useState(false);
  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [activeSettingTab, setActiveSettingTab] = useState<
    "logo" | "info" | "sign" | "gst" | null
  >("info");
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [gstModalOpen, setGstModalOpen] = useState(false);
  const [addEmailModalOpen, setAddEmailModalOpen] = useState(false);
  const [addPaymentKeysModalOpen, setAddPaymentKeysModalOpen] = useState(false);
 const [addStampModalOpen, setStampModalOpen] = useState(false);

  const [schoolName, setSchoolName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [gstNumber, setGstNumber] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [cgst, setCgst] = useState<number>(0);
  const [sgst, setSgst] = useState<number>(0);

  const [transportUploadModal, setTransportUploadModal] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleUpdateSchool = () => {
  // ❌ agar kuch bhi change nahi hua
  if (
    schoolName === institute?.name &&
    email === institute?.email &&
    phone === institute?.PhoneNumber &&
    address === institute?.address
  ) {
    console.log("❌ NO CHANGES MADE");
    return;
  }

  setIsLoading(true);

  // 3️⃣ API ko exactly kya payload bhej rahe hain?
  const payload = {
    name: schoolName,
    email: email,
    institutePhoneNumber: phone,
    address: address,
    gst: {
      number: gstNumber,
    },
  };

  updateschooldetails(institute?._id, payload)
    .then((res: any) => {
    console.log("update gst :", res);
    
      SuccessNotification("Changes Updated Successfully ✅");

      dispatch(
        setDetails({
          ...institute,
          name: schoolName,
          email: email,
          phoneNumber: phone,
          address: address,
          gst: {
            ...institute?.gst,
            number: gstNumber,
          },
        }),
      );

      setIsLoading(false);
      setSettingsOpened(false);
    })
    .catch((err: any) => {

      ErrorNotification("Something went wrong ❌");
      setIsLoading(false);
    });
};


  useEffect(() => {
    if (institute) {
      setSchoolName(institute.name || "");
      setEmail(institute.email || "");
      setPhone(institute.phoneNumber || "");
      setAddress(institute.address || "");
        setGstNumber(institute?.gst?.number || "");
      setCgst(institute?.gst?.cgst ?? 0);
      setSgst(institute?.gst?.sgst ?? 0);
    }
  }, [institute]);

  const handleUpdateGST = () => {
    setIsLoading(true);
    updateschoolGST(institute?._id, { cgst, sgst })
      .then((res: any) => {
        setIsLoading(false);
        SuccessNotification("GST Updated!!");
        setSettingsOpened(false);
      })
      .catch((e) => {
        console.log(e);
        setIsLoading(false);
      });
  };

  return (
    <>
      <Notifications />
      <Modal
        opened={settingsOpened}
        onClose={() => setSettingsOpened(false)}
        centered
        size="xl"
        withCloseButton={false}
      >
        {/* HEADER */}
        <Flex align="center" justify="space-between" mb="md">
          <Flex align="center" gap={10}>
            <Box
              style={{
                background: "#EAF1FF",
                borderRadius: "50%",
                padding: "8px",
              }}
            >
              <IoSettingsOutline size={20} color="#2F6FED" />
            </Box>

            <Box>
              <Text fw={700} fz="lg">
                Settings
              </Text>
              <Text size="xs" c="dimmed">
                Manage your school profile and preferences.
              </Text>
            </Box>
          </Flex>

          <IoMdClose
            size={22}
            style={{ cursor: "pointer" }}
            onClick={() => setSettingsOpened(false)}
          />
        </Flex>

        <Divider mb="md" />

        <Flex>
          {/* LEFT SIDE */}
          <Stack
            w="220px"
            p="sm"
            style={{
              borderRight: "1px solid #eee",
            }}
          >
            {/* CHANGE INFO */}
            <Flex
              align="center"
              gap={10}
              style={{
                padding: "10px",
                borderRadius: "8px",
                cursor: "pointer",
                background:
                  activeSettingTab === "info" ? "#EAF1FF" : "transparent",
              }}
              onClick={() => setActiveSettingTab("info")}
            >
              <IoSettingsOutline size={20} />
              <Text size="sm" fw={500}>
                Change School Information
              </Text>
            </Flex>

            {/* ADD LOGO */}
            <Flex
              align="center"
              gap={10}
              style={{
                padding: "10px",
                borderRadius: "8px",
                cursor: "pointer",
                background:
                  activeSettingTab === "logo" ? "#EAF1FF" : "transparent",
              }}
              onClick={() => {
                setSettingsOpened(false);
                setLogoModalOpen(true);
              }}
            >
              <MdOutlineImage size={20} />
              <Text size="sm" fw={500}>
                Add School Logo
              </Text>
            </Flex>

            <Flex
              align="center"
              gap={10}
              style={{
                padding: "10px",
                borderRadius: "8px",
                cursor: "pointer",
                background:
                  activeSettingTab === "sign" ? "#EAF1FF" : "transparent",
              }}
              onClick={() => {
                setSettingsOpened(false);
                setSignatureModalOpen(true);
              }}
            >
              <FaSignature size={20} />
              <Text size="sm" fw={500}>
                Add Signatures
              </Text>
            </Flex>

            <Flex
              align="center"
              gap={10}
              style={{
                padding: "10px",
                borderRadius: "8px",
                cursor: "pointer",
                background:
                  activeSettingTab === "gst" ? "#EAF1FF" : "transparent",
              }}
              onClick={() => {
                // setSettingsOpened(false);
                // setGstModalOpen(true);
                setActiveSettingTab("gst");
              }}
            >
              <CiMoneyCheck1 size={20} />
              <Text size="sm" fw={500}>
                Add Fees GST
              </Text>


            </Flex>

            <Flex
              align="center"
              gap={10}
              style={{
                padding: "10px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
              onClick={() => {
                setSettingsOpened(false);
                setTransportUploadModal(true);
              }}
            >
              <LiaBusAltSolid size={20} />
              <Text size="sm" fw={500}>
                Upload Transport Charges
              </Text>
            </Flex>
            <Flex
              align="center"
              gap={10}
              style={{
                padding: "10px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
              onClick={() => {
                setSettingsOpened(false);
                setAddEmailModalOpen(true);
              }}
            >
              <FaUsers size={20} />
              <Text size="sm" fw={500}>
                Add Email
              </Text>
            </Flex>

            <Flex
              align="center"
              gap={10}
              style={{
                padding: "10px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
              onClick={() => {
                setSettingsOpened(false);
                setAddPaymentKeysModalOpen(true);
              }}
            >
              <CiMoneyCheck1 size={20} />
              <Text size="sm" fw={500}>
                Payment Keys
              </Text>
            </Flex>

  <Flex
              align="center"
              gap={10}
              style={{
                padding: "10px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
              onClick={() => {
                setSettingsOpened(false);
               setStampModalOpen(true);
              }}
            >
              <CiMoneyCheck1 size={20} />
              <Text size="sm" fw={500}>
                Add Stamp
              </Text>
            </Flex>
<Flex
  align="center"
  gap={10}
  style={{
    padding: "10px",
    borderRadius: "8px",
    cursor: "pointer",
  }}
  onClick={() => {
    setSettingsOpened(false);
    props.onSelectTab(Tabs.MARKSHEET);
  }}
>
  <PiStudent size={20} />
  <Text size="sm" fw={500}>
    Marksheet
  </Text>
</Flex>
          </Stack>

          {/* RIGHT SIDE */}
          <Box flex={1} pl="md">
            {activeSettingTab === "info" && (
              <Stack
                p="lg"
                style={{
                  border: "1px solid #eee",
                  borderRadius: "12px",
                  background: "white",
                }}
              >
                <Text fw={700} fz="lg">
                  School Profile
                </Text>

                <Text size="sm" c="dimmed">
                  Update your school information and logo.
                </Text>

                {/* LOGO SECTION */}
                <Flex
                  justify="space-between"
                  align="center"
                  p="md"
                  style={{
                    border: "1px dashed #A0B7FF",
                    borderRadius: "10px",
                    background: "#EAF1FF",
                  }}
                >
                  <Box>
                    <Text fw={500}>School Logo</Text>
                    <Text size="xs" c="dimmed">
                      Recommended size 512x512px
                    </Text>
                  </Box>

                  <Button
                    variant="outline"
                    color="blue"
                    onClick={() => {
                      setSettingsOpened(false);
                      setLogoModalOpen(true);
                    }}
                  >
                    Add Logo
                  </Button>
                </Flex>

                {/* FORM */}
                <TextInput
                  label="Change School Name"
                  placeholder="Enter school name"
                  value={schoolName}
                  radius="md"
                  onChange={(e) => setSchoolName(e.currentTarget.value)}
                />

                <TextInput
                  label="Change Email"
                  placeholder="Enter school email"
                  value={email}
                  radius="md"
                  onChange={(e) => setEmail(e.currentTarget.value)}
                />

                <TextInput
                  label="Change Phone Number"
                  placeholder="Enter phone number"
                  value={phone}
                  radius="md"
                  onChange={(e) => setPhone(e.currentTarget.value)}
                />

                <TextInput
  label="GST Number"
  placeholder="Enter GST number"
  value={gstNumber}
  radius="md"
  onChange={(e) => setGstNumber(e.currentTarget.value.toUpperCase())}
/>


                <Textarea
                  label="Change Address"
                  placeholder="Enter school address"
                  radius="md"
                  value={address}
                  onChange={(e) => setAddress(e.currentTarget.value)}
                />

                {/* ACTION BUTTONS */}
                <Flex justify="flex-end" gap="sm" mt="md">
                  <Button
                    variant="default"
                    onClick={() => setSettingsOpened(false)}
                  >
                    Cancel
                  </Button>

                  <Button
                    color="blue"
                    loading={isLoading}
                    onClick={handleUpdateSchool}
                  >
                    Save Changes
                  </Button>
                </Flex>
              </Stack>
            )}

            {activeSettingTab === "gst" && (
              <Stack
                p="lg"
                style={{
                  border: "1px solid #eee",
                  borderRadius: "12px",
                  background: "white",
                }}
              >
                <Text fw={700} fz="lg">
                  Fees GST Percentage
                </Text>

                <Text size="sm" c="dimmed">
                  Update your course fees GST.
                </Text>

                <TextInput
                  label="Change CGST"
                  placeholder="Enter CGST"
                  value={String(cgst)}
                  radius="md"
                  onChange={(e) => setCgst(Number(e.currentTarget.value))}
                />

                <TextInput
                  label="Change SGST"
                  placeholder="Enter SGST"
                  value={String(sgst)}
                  radius="md"
                  onChange={(e) => setSgst(Number(e.currentTarget.value))}
                />
                {/* ACTION BUTTONS */}
                <Flex justify="flex-end" gap="sm" mt="md">
                  <Button
                    variant="default"
                    onClick={() => setSettingsOpened(false)}
                  >
                    Cancel
                  </Button>

                  <Button
                    color="blue"
                    loading={isLoading}
                    onClick={handleUpdateGST}
                  >
                    Save Changes
                  </Button>
                </Flex>
              </Stack>
            )}
          </Box>
        </Flex>
      </Modal>

      <LogoModal
        opened={logoModalOpen}
        onClose={() => setLogoModalOpen(false)}
        institute={institute}
      />

      <SignatureModal
        opened={signatureModalOpen}
        onClose={() => setSignatureModalOpen(false)}
        institute={institute}
      />

      <TransportChargesUploadModal
        opened={transportUploadModal}
        onClose={() => setTransportUploadModal(false)}
        institute={institute}
      />

      <AddEmailModal
        opened={addEmailModalOpen}
        onClose={() => setAddEmailModalOpen(false)}
        institute={institute}
      />


      <AddPaymentKeysModal
        opened={addPaymentKeysModalOpen}
        onClose={() => setAddPaymentKeysModalOpen(false)}
        institute={institute}
      />
<StampModal
        opened={addStampModalOpen}
        onClose={() =>  setStampModalOpen(false)}
        institute={institute}
      />
    
      
    <Stack
  w={props.isCollapsed ? "80px" : "260px"}
  h="100%"
  gap={0}
  style={{
    flexShrink: 0,
    overflow: "hidden",
    transition: "width 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
  }}
  p={0}
>
        <Stack
          w={"100%"}
          c={"#1B2559"}
          h={"100%"}
          gap={0}
          style={{
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            borderRadius: "0px",
            borderRight: "none",
            boxShadow: "1px 0 0 0 #F1F4F9",
          }}
          bg={"#FFFFFF"}
        >
          <Flex
            align="center"
            justify={hovered ? "start" : "center"}
            direction="row"
            gap={10}
            pl={hovered ? 18 : 0}
            pt={14}
            pb={10}
            style={{
              minHeight: "72px",
              flexShrink: 0,
              transition: "all 0.3s ease",
            }}
          >
            {/* LOGO */}
            <img
              src="/logo1.png"
              alt="logo"
              style={{
                width: "38px",
                height: "38px",
                transition: "all 0.3s ease",
                transform: hovered ? "scale(1.05)" : "scale(1)",
              }}
            />

            {/* TEXT */}
            <Flex
              direction="column"
              style={{
                opacity: hovered ? 1 : 0,
                width: hovered ? "auto" : "0px",
                overflow: "hidden",
                transition: "all 0.3s ease",
                whiteSpace: "nowrap",
              }}
            >
              <Text fw={700} fz="1.15rem" style={{ lineHeight: 1.1 }}>
                <span style={{ color: "#1B2559" }}>Shiksha</span>
                <span style={{ color: "#2F6FED" }}>Pay</span>
              </Text>
              <Text fz={11} fw={500} c="#94A3C4">
                Smart Learning Platform
              </Text>
            </Flex>
          </Flex>

          <Divider size={1} color="#EDF1F7" style={{ flexShrink: 0 }} />
          <Stack
            gap={0}
            style={{
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
            }}
            align="center"
          >
            <Box
              w={"100%"}
              px={hovered ? 12 : 8}
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                overflowX: "hidden",
              }}
            >
          

<Flex
  onClick={props.onClickCollapse}
  align="center"
  justify={hovered ? "flex-start" : "center"}
  gap={12}
  my={10}
  p="8px"
  style={{
    cursor: "pointer",
    borderRadius: "12px",
    background: "#EEF3FF",
    color: "#2F6FED",
    border: "1px solid #DCE7FF",
    transition: "all 0.3s ease",
    minHeight: "48px",
  }}
  title={props.isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
>
  <Box
    style={{
      minWidth: "40px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    {props.isCollapsed ? (
      <FaBars size={24} />
    ) : (
      <IoMdClose size={24} />
    )}
  </Box>

  <Box
    style={{
      overflow: "hidden",
      whiteSpace: "nowrap",
      width: hovered ? "auto" : "0px",
      opacity: hovered ? 1 : 0,
      transition: "all 0.3s ease",
    }}
  >
    <Text fw={600} fz={20}>
      {props.isCollapsed ? "Expand" : "Collapse"}
    </Text>
  </Box>
</Flex>
              <Flex
                style={{
                  cursor: "pointer",

                  background:
                    props.activeTab === Tabs.DASHBOARD
                      ? "#EEF3FF"
                      : "transparent",

                  border:
                    props.activeTab === Tabs.DASHBOARD
                      ? "1px solid #DCE7FF"
                      : "1px solid transparent",

                  boxShadow:
                    props.activeTab === Tabs.DASHBOARD
                      ? "0 0 0 1px #DCE7FF"
                      : "none",

                  backdropFilter:
                    props.activeTab === Tabs.DASHBOARD ? "blur(10px)" : "none",

                  color: "#33415C",
                  borderRadius: "12px",
                  padding: "8px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#EEF3FF";
                  e.currentTarget.style.boxShadow =
                    "0 0 8px rgba(47,111,237,0.18)";
                }}
                onMouseLeave={(e) => {
                  if (props.activeTab !== Tabs.DASHBOARD) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.boxShadow = "none";
                  }
                }}
                my={10}
                align={"center"}
                justify={!hovered ? "center" : "start"}
                gap={hovered ? 12 : 0}
                onClick={() => props.onSelectTab(Tabs.DASHBOARD)}
              >
                <Box
                  style={{
                    minWidth: "40px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <MdOutlineDashboard
                    size={28}
                    style={{
                      transition: "all 0.3s ease",
                      transform: hovered ? "scale(1.08)" : "scale(1.1)",
                    }}
                  />
                </Box>

                <Box
                  style={{
                    overflow: "hidden", // 🔥 IMPORTANT
                    transform: hovered
                      ? "translateX(0px)"
                      : "translateX(-10px)",
                    width: hovered ? "auto" : "0px",
                    opacity: hovered ? 1 : 0,
                    marginLeft: hovered ? 6 : 0,
                    transition: "all 0.3s ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Text fw={600} fz={20}>
                    Dashboard
                  </Text>
                </Box>
              </Flex>
              <Flex
                style={{
                  cursor: "pointer",

                  background:
                    props.activeTab === Tabs.STUDENT
                      ? "#EEF3FF"
                      : "transparent",

                  border:
                    props.activeTab === Tabs.STUDENT
                      ? "1px solid #DCE7FF"
                      : "1px solid transparent",

                  boxShadow:
                    props.activeTab === Tabs.STUDENT
                      ? "0 0 0 1px #DCE7FF"
                      : "none",

                  backdropFilter:
                    props.activeTab === Tabs.STUDENT ? "blur(10px)" : "none",

                  color: "#33415C",
                  borderRadius: "12px",
                  padding: "8px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#EEF3FF";
                  e.currentTarget.style.boxShadow =
                    "0 0 8px rgba(47,111,237,0.18)";
                }}
                onMouseLeave={(e) => {
                  if (props.activeTab !== Tabs.STUDENT) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.boxShadow = "none";
                  }
                }}
                my={10}
                align={"center"}
                justify={!hovered ? "center" : "start"}
                gap={hovered ? 12 : 0}
                onClick={() => props.onSelectTab(Tabs.STUDENT)}
              >
                <Box
                  style={{
                    minWidth: "40px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <PiStudent
                    size={28}
                    style={{
                      transition: "all 0.3s ease",
                      transform: hovered ? "scale(1.08)" : "scale(1.1)",
                    }}
                  />
                </Box>

                <Box
                  style={{
                    overflow: "hidden",
                    width: hovered ? "auto" : "0px",
                    transform: hovered
                      ? "translateX(0px)"
                      : "translateX(-10px)",
                    opacity: hovered ? 1 : 0,
                    marginLeft: hovered ? 6 : 0,
                    transition: "all 0.3s ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Text fw={600} fz={20}>
                    Student
                  </Text>
                </Box>
              </Flex>
              <Flex
                style={{
                  cursor: "pointer",

                  background:
                    props.activeTab === Tabs.TEACHER
                      ? "#EEF3FF"
                      : "transparent",

                  border:
                    props.activeTab === Tabs.TEACHER
                      ? "1px solid #DCE7FF"
                      : "1px solid transparent",

                  boxShadow:
                    props.activeTab === Tabs.TEACHER
                      ? "0 0 0 1px #DCE7FF"
                      : "none",

                  backdropFilter:
                    props.activeTab === Tabs.TEACHER ? "blur(10px)" : "none",

                  color: "#33415C",
                  borderRadius: "12px",
                  padding: "8px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#EEF3FF";
                  e.currentTarget.style.boxShadow =
                    "0 0 8px rgba(47,111,237,0.18)";
                }}
                onMouseLeave={(e) => {
                  if (props.activeTab !== Tabs.TEACHER) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.boxShadow = "none";
                  }
                }}
                my={10}
                align={"center"}
                justify={!hovered ? "center" : "start"}
                gap={hovered ? 12 : 0}
                onClick={() => props.onSelectTab(Tabs.TEACHER)}
              >
                <Box
                  style={{
                    minWidth: "40px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <LiaChalkboardTeacherSolid
                    size={28}
                    style={{
                      transition: "all 0.3s ease",
                      transform: hovered ? "scale(1.08)" : "scale(1.1)",
                    }}
                  />
                </Box>

                <Box
                  style={{
                    overflow: "hidden",
                    width: hovered ? "auto" : "0px",
                    transform: hovered
                      ? "translateX(0px)"
                      : "translateX(-10px)",
                    opacity: hovered ? 1 : 0,
                    marginLeft: hovered ? 6 : 0,
                    transition: "all 0.3s ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Text fw={600} fz={20}>
                    Teacher
                  </Text>
                </Box>
              </Flex>
              {/* BUSINESS MAIN */}
              <Flex
                style={{
                  cursor: "pointer",

                  background: openBusiness
                    ? "#EEF3FF"
                    : "transparent",

                  border: openBusiness
                    ? "1px solid #DCE7FF"
                    : "1px solid transparent",

                  boxShadow: openBusiness
                    ? "0 0 0 1px #DCE7FF"
                    : "none",

                  backdropFilter: openBusiness ? "blur(10px)" : "none",

                  color: "#33415C",
                  borderRadius: "12px",
                  padding: "8px",
                  transition: "all 0.3s ease",
                }}
                my={10}
                align={"center"}
                justify={!hovered ? "center" : "start"}
                gap={hovered ? 12 : 0}
                onClick={() => setOpenBusiness(!openBusiness)}
              >
                <Box
                  style={{
                    minWidth: "40px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <MdBusiness
                    size={28}
                    style={{
                      transition: "all 0.3s ease",
                      transform: hovered ? "scale(1.08)" : "scale(1.1)",
                    }}
                  />
                </Box>

                <Box
                  style={{
                    overflow: "hidden",
                    width: hovered ? "auto" : "0px",
                    transform: hovered
                      ? "translateX(0px)"
                      : "translateX(-10px)",
                    opacity: hovered ? 1 : 0,
                    marginLeft: hovered ? 6 : 0,
                    transition: "all 0.3s ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Flex align="center" gap={4}>
                    <Text fw={600} fz={20} style={{ fontFamily: "var(--mantine-font-family)" }}>
                      Business
                    </Text>

                    {/* Arrow */}
                    <MdKeyboardArrowDown
                      size={20}
                      style={{
                        transition: "all 0.3s ease",
                        transform: openBusiness
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                      }}
                    />
                  </Flex>
                </Box>
              </Flex>

              {/* DROPDOWN ITEMS */}
              {openBusiness && hovered && (
                <Stack pl={30} gap={5}>
                  {/* Expenses */}
                  <Flex
                    style={{
                      cursor: "pointer",
                      background:
                        props.activeTab === Tabs.EXPENSE
                          ? "#EEF3FF"
                          : "transparent",

                      color: "#33415C",
                      borderRadius: "8px",
                      padding: "6px",
                    }}
                    align="center"
                    gap={10}
                    onClick={() => props.onSelectTab(Tabs.EXPENSE)}
                  >
                    <Receipt size={25} color="#5B6B8C" />
                    <Text fw={600} fz={20} c="#33415C" style={{ fontFamily: "var(--mantine-font-family)" }}>Expense</Text>
                  </Flex>

                  {/* Earnings */}
                  <Flex
                    style={{
                      cursor: "pointer",
                      background:
                        props.activeTab === Tabs.EARNING
                          ? "#EEF3FF"
                          : "transparent",

                      color: "#33415C",
                      borderRadius: "8px",
                      padding: "6px",
                    }}
                    align="center"
                    gap={10}
                    onClick={() => props.onSelectTab(Tabs.EARNING)}
                  >
                    <Wallet size={25} color="#5B6B8C" />
                    <Text fw={600} fz={20} c="#33415C" style={{ fontFamily: "var(--mantine-font-family)" }}>Earnings</Text>
                  </Flex>
                </Stack>
              )}

              {/* Marketing MAIN */}
              <Flex
                style={{
                  cursor: "pointer",

                  background: openMarketing
                    ? "#EEF3FF"
                    : "transparent",

                  border: openMarketing
                    ? "1px solid #DCE7FF"
                    : "1px solid transparent",

                  boxShadow: openMarketing
                    ? "0 0 0 1px #DCE7FF"
                    : "none",

                  backdropFilter: openMarketing ? "blur(10px)" : "none",

                  color: "#33415C",
                  borderRadius: "12px",
                  padding: "8px",
                  transition: "all 0.3s ease",
                }}
                my={10}
                align={"center"}
                justify={!hovered ? "center" : "start"}
                gap={hovered ? 12 : 0}
                onClick={() => setOpenMarketing(!openMarketing)}
              // direction={"column"}
              >
                <Box
                  style={{
                    minWidth: "40px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <FaArrowTrendUp size={25} />
                </Box>

                <Box
                  style={{
                    overflow: "hidden",
                    width: hovered ? "auto" : "0px",
                    transform: hovered
                      ? "translateX(0px)"
                      : "translateX(-10px)",
                    opacity: hovered ? 1 : 0,
                    marginLeft: hovered ? 6 : 0,
                    transition: "all 0.3s ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Flex align="center" gap={4}>
                    <Text fw={600} fz={20} style={{ fontFamily: "var(--mantine-font-family)" }}>
                      Marketing
                    </Text>
                    {/* Arrow */}
                    <MdKeyboardArrowDown
                      size={20}
                      style={{
                        transition: "all 0.3s ease",
                        transform: openMarketing
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                      }}
                    />
                  </Flex>
                </Box>
              </Flex>

              {/* DROPDOWN ITEMS */}
              {openMarketing && hovered && (
                <Stack pl={30} gap={5}>
                  {/* LEads */}
                  <Flex
                    style={{
                      cursor: "pointer",
                      background:
                        props.activeTab === Tabs.LEADS
                          ? "#EEF3FF"
                          : "transparent",

                      color: "#33415C",
                      borderRadius: "8px",
                      padding: "6px",
                    }}
                    align="center"
                    gap={10}
                    onClick={() => props.onSelectTab(Tabs.LEADS)}
                  >
                    <FaFacebook size={25} />
                    <Text fw={500}>Facebook Leads</Text>
                  </Flex>
                  <Flex
                    style={{
                      cursor: "pointer",
                      background:
                        props.activeTab === Tabs.WHATSAPPLEADS
                          ? "#EEF3FF"
                          : "transparent",

                      color: "#33415C",
                      borderRadius: "8px",
                      padding: "6px",
                    }}
                    align="center"
                    gap={10}
                    onClick={() => props.onSelectTab(Tabs.WHATSAPPLEADS)}
                  >
                    <FaWhatsapp size={25} />
                    <Text fw={500}>Whatsapp Leads</Text>
                  </Flex>

                  {/* INTEGRATION */}
                  <Flex
                    style={{
                      cursor: "pointer",
                      background:
                        props.activeTab === Tabs.INTEGRATION
                          ? "#EEF3FF"
                          : "transparent",

                      color: "#33415C",
                      borderRadius: "8px",
                      padding: "6px",
                    }}
                    align="center"
                    gap={10}
                    onClick={() => props.onSelectTab(Tabs.INTEGRATION)}
                  >
                    <TbPlugConnected size={25} />
                    <Text fw={500}>Integration</Text>
                  </Flex>
                </Stack>
              )}
              {institute?.featureAccess?.transportManagement && (
                <Flex
                  style={{
                    cursor: "pointer",

                    background:
                      props.activeTab === Tabs.TRANSPORT
                        ? "#EEF3FF"
                        : "transparent",

                    border:
                      props.activeTab === Tabs.TRANSPORT
                        ? "1px solid #DCE7FF"
                        : "1px solid transparent",

                    boxShadow:
                      props.activeTab === Tabs.TRANSPORT
                        ? "0 0 0 1px #DCE7FF"
                        : "none",

                    backdropFilter:
                      props.activeTab === Tabs.TRANSPORT
                        ? "blur(10px)"
                        : "none",

                    color: "#33415C",
                    borderRadius: "12px",
                    padding: "8px",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#EEF3FF";
                    e.currentTarget.style.boxShadow =
                      "0 0 8px rgba(47,111,237,0.18)";
                  }}
                  onMouseLeave={(e) => {
                    if (props.activeTab !== Tabs.TRANSPORT) {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  }}
                  my={10}
                  align={"center"}
                  justify={!hovered ? "center" : "start"}
                  gap={hovered ? 12 : 0}
                  onClick={() => props.onSelectTab(Tabs.TRANSPORT)}
                >
                  <Box
                    style={{
                      minWidth: "40px",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <LiaBusAltSolid
                      size={28}
                      style={{
                        transition: "all 0.3s ease",
                        transform: hovered ? "scale(1.08)" : "scale(1.1)",
                      }}
                    />
                  </Box>

                  <Box
                    style={{
                      overflow: "hidden",
                      width: hovered ? "auto" : "0px",
                      transform: hovered
                        ? "translateX(0px)"
                        : "translateX(-10px)",
                      opacity: hovered ? 1 : 0,
                      marginLeft: hovered ? 6 : 0,
                      transition: "all 0.3s ease",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Text fw={600} fz={20}>
                      Transport
                    </Text>
                  </Box>
                </Flex>
              )}

              {/* ADMIN MANAGEMENT */}
              <Flex
                style={{
                  cursor: "pointer",
                  background:
                    props.activeTab === Tabs.ADMIN_MANAGEMENT
                      ? "#EEF3FF"
                      : "transparent",
                  border:
                    props.activeTab === Tabs.ADMIN_MANAGEMENT
                      ? "1px solid #DCE7FF"
                      : "1px solid transparent",
                  boxShadow:
                    props.activeTab === Tabs.ADMIN_MANAGEMENT
                      ? "0 0 0 1px #DCE7FF"
                      : "none",
                  color: "#33415C",
                  borderRadius: "12px",
                  padding: "8px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#EEF3FF";
                  e.currentTarget.style.boxShadow =
                    "0 0 8px rgba(47,111,237,0.18)";
                }}
                onMouseLeave={(e) => {
                  if (props.activeTab !== Tabs.ADMIN_MANAGEMENT) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.boxShadow = "none";
                  }
                }}
                my={10}
                align={"center"}
                justify={!hovered ? "center" : "start"}
                gap={hovered ? 12 : 0}
                onClick={() => props.onSelectTab(Tabs.ADMIN_MANAGEMENT)}
              >
                <Box
                  style={{
                    minWidth: "40px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <ShieldCheck size={24} />
                </Box>
                <Box
                  style={{
                    overflow: "hidden",
                    width: hovered ? "auto" : "0px",
                    transform: hovered ? "translateX(0px)" : "translateX(-10px)",
                    opacity: hovered ? 1 : 0,
                    marginLeft: hovered ? 6 : 0,
                    transition: "all 0.3s ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Text fw={600} fz={17}>
                    Admin Management
                  </Text>
                </Box>
              </Flex>

              {/* FRANCHISE / BRANCHES & VERIFICATION */}
              <Flex
                  style={{
                    cursor: "pointer",
                    background:
                      props.activeTab === Tabs.FRANCHISE
                        ? "#EEF3FF"
                        : "transparent",
                    border:
                      props.activeTab === Tabs.FRANCHISE
                        ? "1px solid #DCE7FF"
                        : "1px solid transparent",
                    boxShadow:
                      props.activeTab === Tabs.FRANCHISE
                        ? "0 0 0 1px #DCE7FF"
                        : "none",
                    color: "#33415C",
                    borderRadius: "12px",
                    padding: "8px",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#EEF3FF";
                    e.currentTarget.style.boxShadow =
                      "0 0 8px rgba(47,111,237,0.18)";
                  }}
                  onMouseLeave={(e) => {
                    if (props.activeTab !== Tabs.FRANCHISE) {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  }}
                  my={10}
                  align={"center"}
                  justify={!hovered ? "center" : "start"}
                  gap={hovered ? 12 : 0}
                  onClick={() => props.onSelectTab(Tabs.FRANCHISE)}
                >
                  <Box
                    style={{
                      minWidth: "40px",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Building2 size={24} />
                  </Box>
                  <Box
                    style={{
                      overflow: "hidden",
                      width: hovered ? "auto" : "0px",
                      transform: hovered ? "translateX(0px)" : "translateX(-10px)",
                      opacity: hovered ? 1 : 0,
                      marginLeft: hovered ? 6 : 0,
                      transition: "all 0.3s ease",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Text fw={600} fz={16}>
                      Franchise & Verify
                    </Text>
                  </Box>
                </Flex>
            </Box>

            <Box
              w={"100%"}
              px={hovered ? 12 : 8}
              py={10}
              style={{
                flexShrink: 0,
                borderTop: "1px solid #EDF1F7",
                background: "#FFFFFF",
              }}
            >
              <Flex
                align="center"
                justify={hovered ? "space-between" : "center"}
                px={hovered ? 6 : 0}
                mb={10}
                mt={4}
              >
                <Flex align="center" gap={10}>
                  <FaMoon size={16} color="#7C8DB5" />
                  {hovered && (
                    <Text fz={14} fw={500} c="#33415C">
                      Dark Mode
                    </Text>
                  )}
                </Flex>
                {hovered && (
                  <Switch
                    checked={isDarkMode}
                    onChange={(e) => setIsDarkMode(e.currentTarget.checked)}
                    color="blue"
                    size="sm"
                  />
                )}
              </Flex>

              <Divider size={1} color="#EDF1F7" mb={8} />

              <Flex
                style={{
                  cursor: "pointer",
                  borderRadius: "10px",
                  padding: "6px",
                }}
                my={4}
                align={"center"}
                gap={hovered ? 12 : 0}
                justify={!hovered ? "center" : "start"}
                onClick={() => setSettingsOpened(true)}
              >
                <Box
                  style={{
                    minWidth: "40px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <IoSettingsOutline size={24} />
                </Box>

                <Box
                  style={{
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    transition: "all 0.3s ease",
                    width: hovered ? "auto" : "0px",
                    opacity: hovered ? 1 : 0,
                    marginLeft: hovered ? 6 : 0,
                  }}
                >
                  <Text fw={600} fz={15}>
                    Settings
                  </Text>
                </Box>
              </Flex>

              <Flex
                style={{
                  cursor: "pointer",
                  borderRadius: "10px",
                  padding: "6px",
                  color: "#E11D48",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#FFF1F2";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
                my={4}
                align={"center"}
                gap={hovered ? 12 : 0}
                justify={!hovered ? "center" : "start"}
                title="Logout"
                onClick={() => {
                  SuccessNotification("Log out!!");
                  LogOut();
                  dispatch(saveToken(""));
                  setTimeout(() => {
                    navigation.push("/");
                  }, 800);
                }}
              >
                <Box
                  style={{
                    minWidth: "40px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <AiOutlineLogout size={24} />
                </Box>
                <Box
                  style={{
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    transition: "all 0.3s ease",
                    width: hovered ? "auto" : "0px",
                    opacity: hovered ? 1 : 0,
                    marginLeft: hovered ? 6 : 0,
                  }}
                >
                  <Text fw={600} fz={15} c="#E11D48">
                    Logout
                  </Text>
                  {institute?.name ? (
                    <Text
                      fz={11}
                      c="#64748B"
                      style={{
                        maxWidth: "155px",
                        whiteSpace: "nowrap",
                        textOverflow: "ellipsis",
                        overflow: "hidden",
                      }}
                    >
                      {institute.name}
                    </Text>
                  ) : null}
                </Box>
              </Flex>
            </Box>
          </Stack>
        </Stack>
      </Stack>
    </>
  );
};
