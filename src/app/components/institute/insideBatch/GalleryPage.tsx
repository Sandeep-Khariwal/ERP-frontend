"use client";

import { useState, useCallback, useEffect } from "react";
import {
  Box,
  Button,
  TextInput,
  Text,
  Title,
  Group,
  Stack,
  Paper,
  ThemeIcon,
  Flex,
  FileInput,
  Grid,
  Card,
  Image,
  Badge,
  Modal,
  ActionIcon,
  Tooltip,
  Textarea,
  Switch,
  LoadingOverlay,
  Progress,
  Divider,
  SimpleGrid,
  ScrollArea,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useMediaQuery, useDisclosure } from "@mantine/hooks";
import {
  IconPlus,
  IconCheck,
  IconX,
  IconUpload,
  IconTrash,
  IconPhoto,
  IconCalendar,
  IconEye,
  IconDownload,
  IconLink,
  IconChevronLeft,
  IconChevronRight,
  IconFolderPlus,
  IconWorld,
  IconLock,
} from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { DeleteGallery } from "@/axios/institute/InstituteDeleteApi";
import { CreateGallery } from "@/axios/institute/InstitutePostApi";
import { GetGallery } from "@/axios/institute/InstituteGetApi";
import {
  UploadThumbnail,
  UploadMultiplePhotosApi,
  UpdateGalleryApi,
} from "@/axios/institute/InstitutePutApi";

// ───────────────── TYPES ─────────────────

export interface EventAlbumItem {
  _id: string;
  id?: string;
  title: string;
  url?: string;
  coverPhoto: string;
  eventDate?: string | Date;
  description?: string;
  photos?: string[];
  status?: "DRAFT" | "PUBLISHED";
  createdAt?: string;
}

interface GalleryPageProps {
  batchId: string;
  batchName?: string;
  instituteId?: string;
}

export default function GalleryPage({
  batchId,
  batchName = "Class Memories",
  instituteId,
}: GalleryPageProps) {
  const isMobile = useMediaQuery("(max-width: 768px)");

  const [albums, setAlbums] = useState<EventAlbumItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modal: Create Album
  const [createOpened, { open: openCreate, close: closeCreate }] = useDisclosure(false);
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState<Date | null>(new Date());
  const [description, setDescription] = useState("");
  const [socialLink, setSocialLink] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>("");
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Modal: View Album
  const [viewOpened, { open: openView, close: closeView }] = useDisclosure(false);
  const [selectedAlbum, setSelectedAlbum] = useState<EventAlbumItem | null>(null);

  // Modal: High-Res Full Image Preview
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState<number | null>(null);

  // Modal: Add Photos to Existing Album
  const [addPhotosOpened, { open: openAddPhotos, close: closeAddPhotos }] = useDisclosure(false);
  const [morePhotos, setMorePhotos] = useState<File[]>([]);
  const [morePhotoPreviews, setMorePhotoPreviews] = useState<string[]>([]);
  const [isAddingPhotos, setIsAddingPhotos] = useState(false);

  // Fetch albums
  const fetchAlbums = useCallback(async () => {
    if (!batchId) return;
    setIsLoading(true);
    try {
      const res: any = await GetGallery(batchId);
      if (res && res.data && res.data.gallery) {
        const raw = res.data.gallery || [];
        const formatted: EventAlbumItem[] = raw.map((item: any, idx: number) => ({
          _id: item._id || item.id || `gal-${idx}`,
          title: item.title || "School Event",
          url: item.url || "",
          coverPhoto: item.coverPhoto || item.url || "",
          eventDate: item.eventDate || item.createdAt || new Date(),
          description: item.description || "",
          photos: Array.isArray(item.photos)
            ? item.photos
            : item.coverPhoto
            ? [item.coverPhoto]
            : [],
          status: item.status || "PUBLISHED",
          createdAt: item.createdAt,
        }));
        setAlbums(formatted);
      } else {
        setAlbums([]);
      }
    } catch (err) {
      console.error("Error fetching gallery:", err);
      setAlbums([]);
    } finally {
      setIsLoading(false);
    }
  }, [batchId]);

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  // Handle Cover Photo Selection
  const handleCoverSelect = (file: File | null) => {
    setCoverFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setCoverPreview(url);
    } else {
      setCoverPreview("");
    }
  };

  // Handle Multiple Photos Selection
  const handlePhotosSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedPhotos((prev) => [...prev, ...filesArray]);
      const newUrls = filesArray.map((f) => URL.createObjectURL(f));
      setPhotoPreviews((prev) => [...prev, ...newUrls]);
    }
  };

  // Remove photo from selection before upload
  const handleRemoveSelectedPhoto = (idx: number) => {
    setSelectedPhotos((prev) => prev.filter((_, i) => i !== idx));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  // Create new album
  const handleCreateAlbum = async () => {
    if (!title.trim()) {
      notifications.show({
        title: "Validation Error",
        message: "Please enter an event or album title.",
        color: "red",
        icon: <IconX size={16} />,
      });
      return;
    }

    if (!coverFile && selectedPhotos.length === 0) {
      notifications.show({
        title: "Validation Error",
        message: "Please upload at least a cover photo or event photographs.",
        color: "red",
        icon: <IconX size={16} />,
      });
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(20);

    try {
      let coverPhotoUrl = "";

      // 1. Upload Cover photo if provided
      if (coverFile) {
        const coverFormData = new FormData();
        coverFormData.append("thumbnail", coverFile);
        const coverRes: any = await UploadThumbnail(coverFormData);
        coverPhotoUrl = coverRes?.url || "";
      }

      setUploadProgress(50);

      // 2. Upload multiple photographs if provided
      let photoUrls: string[] = [];
      if (selectedPhotos.length > 0) {
        const photosFormData = new FormData();
        selectedPhotos.forEach((file) => {
          photosFormData.append("photos", file);
        });
        const photosRes: any = await UploadMultiplePhotosApi(photosFormData);
        if (photosRes && photosRes.urls) {
          photoUrls = photosRes.urls;
        }
      }

      setUploadProgress(85);

      if (!coverPhotoUrl && photoUrls.length > 0) {
        coverPhotoUrl = photoUrls[0];
      }

      // 3. Save album in backend
      const payload = {
        batchId,
        title: title.trim(),
        url: socialLink.trim(),
        coverPhoto: coverPhotoUrl,
        eventDate: eventDate || new Date(),
        description: description.trim(),
        photos: photoUrls.length > 0 ? photoUrls : coverPhotoUrl ? [coverPhotoUrl] : [],
        status: (isPublished ? "PUBLISHED" : "DRAFT") as "DRAFT" | "PUBLISHED",
      };

      await CreateGallery(payload);

      setUploadProgress(100);

      notifications.show({
        title: "Album Created",
        message: `Event album "${title.trim()}" created successfully with ${payload.photos.length} photos!`,
        color: "green",
        icon: <IconCheck size={16} />,
      });

      // Reset form
      closeCreate();
      setTitle("");
      setDescription("");
      setSocialLink("");
      setCoverFile(null);
      setCoverPreview("");
      setSelectedPhotos([]);
      setPhotoPreviews([]);
      setUploadProgress(0);

      fetchAlbums();
    } catch (err: any) {
      notifications.show({
        title: "Upload Failed",
        message: err?.message || "Failed to upload album photos. Please try again.",
        color: "red",
        icon: <IconX size={16} />,
      });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  // Toggle publish / unpublish status
  const handleToggleStatus = async (album: EventAlbumItem) => {
    const nextStatus = album.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      await UpdateGalleryApi(batchId, album._id, { status: nextStatus });
      setAlbums((prev) =>
        prev.map((a) => (a._id === album._id ? { ...a, status: nextStatus } : a))
      );
      notifications.show({
        title: nextStatus === "PUBLISHED" ? "Album Published" : "Album Un-published",
        message: `Album is now ${nextStatus.toLowerCase()} to parents.`,
        color: nextStatus === "PUBLISHED" ? "green" : "orange",
        icon: <IconCheck size={16} />,
      });
    } catch {
      notifications.show({
        title: "Error",
        message: "Failed to update album status.",
        color: "red",
        icon: <IconX size={16} />,
      });
    }
  };

  // Delete event album
  const handleDeleteAlbum = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete the album "${name}"?`)) return;
    try {
      await DeleteGallery(id);
      notifications.show({
        title: "Deleted",
        message: "Album deleted successfully.",
        color: "blue",
        icon: <IconCheck size={16} />,
      });
      fetchAlbums();
      if (selectedAlbum?._id === id) {
        closeView();
        setSelectedAlbum(null);
      }
    } catch {
      notifications.show({
        title: "Error",
        message: "Failed to delete album.",
        color: "red",
        icon: <IconX size={16} />,
      });
    }
  };

  // Add more photos to an existing album
  const handleUploadMorePhotos = async () => {
    if (!selectedAlbum || morePhotos.length === 0) return;
    setIsAddingPhotos(true);
    try {
      const photosFormData = new FormData();
      morePhotos.forEach((file) => {
        photosFormData.append("photos", file);
      });
      const photosRes: any = await UploadMultiplePhotosApi(photosFormData);
      const newUrls = photosRes?.urls || [];

      const existingPhotos = selectedAlbum.photos || [];
      const updatedPhotos = [...existingPhotos, ...newUrls];

      await UpdateGalleryApi(batchId, selectedAlbum._id, {
        photos: updatedPhotos,
      });

      notifications.show({
        title: "Photos Added",
        message: `${newUrls.length} new photos added to "${selectedAlbum.title}".`,
        color: "green",
        icon: <IconCheck size={16} />,
      });

      setSelectedAlbum((prev) => (prev ? { ...prev, photos: updatedPhotos } : null));
      closeAddPhotos();
      setMorePhotos([]);
      setMorePhotoPreviews([]);
      fetchAlbums();
    } catch (err: any) {
      notifications.show({
        title: "Error",
        message: err?.message || "Failed to add photos to album.",
        color: "red",
        icon: <IconX size={16} />,
      });
    } finally {
      setIsAddingPhotos(false);
    }
  };

  // Download individual photo helper
  const handleDownloadPhoto = (url: string, index: number) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `photo_${index + 1}.jpg`;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <Box p={isMobile ? "xs" : "md"} pos="relative">
      <LoadingOverlay visible={isLoading} overlayProps={{ blur: 1 }} />

      {/* Header Banner */}
      <Paper p="md" radius="md" withBorder mb="lg" bg="white">
        <Flex justify="space-between" align="center" wrap="wrap" gap="md">
          <Group>
            <ThemeIcon size={44} radius="md" color="teal">
              <IconPhoto size={26} />
            </ThemeIcon>
            <Box>
              <Title order={3} c="#1e293b">
                Event Gallery & Photographs
              </Title>
              <Text fz="sm" c="dimmed">
                Create event photo albums for <strong>{batchName}</strong>. Parents can view and download high-resolution event memories.
              </Text>
            </Box>
          </Group>

          <Button
            color="teal"
            leftSection={<IconFolderPlus size={18} />}
            onClick={openCreate}
          >
            Create Event Album
          </Button>
        </Flex>
      </Paper>

      {/* Album Cards Grid */}
      {albums.length === 0 ? (
        <Paper p="xl" radius="md" withBorder ta="center" bg="white">
          <ThemeIcon size={64} radius="xl" color="gray" variant="light" mb="md">
            <IconPhoto size={36} />
          </ThemeIcon>
          <Title order={4} c="#334155" mb="xs">
            No Event Albums Yet
          </Title>
          <Text c="dimmed" fz="sm" mb="md" maw={450} mx="auto">
            Upload photographs from Annual Functions, Sports Day, School Trips, or celebrations to share with parents.
          </Text>
          <Button color="teal" variant="light" leftSection={<IconPlus size={16} />} onClick={openCreate}>
            Create First Album
          </Button>
        </Paper>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg">
          {albums.map((album) => {
            const photoCount = album.photos?.length || 1;
            const displayDate = album.eventDate
              ? new Date(album.eventDate).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "Event Date";

            return (
              <Card key={album._id} shadow="sm" padding="md" radius="md" withBorder bg="white">
                <Card.Section pos="relative">
                  <Image
                    src={album.coverPhoto || "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=500"}
                    height={180}
                    alt={album.title}
                    fallbackSrc="https://placehold.co/600x400/e2e8f0/475569?text=School+Event"
                  />
                  <Badge
                    pos="absolute"
                    top={10}
                    right={10}
                    color="dark"
                    variant="filled"
                    size="sm"
                    leftSection={<IconPhoto size={12} />}
                  >
                    {photoCount} {photoCount === 1 ? "Photo" : "Photos"}
                  </Badge>

                  <Badge
                    pos="absolute"
                    top={10}
                    left={10}
                    color={album.status === "PUBLISHED" ? "green" : "yellow"}
                    variant="filled"
                    size="xs"
                  >
                    {album.status}
                  </Badge>
                </Card.Section>

                <Stack gap={6} mt="sm">
                  <Title order={5} lineClamp={1} c="#1e293b">
                    {album.title}
                  </Title>

                  <Group gap={6}>
                    <IconCalendar size={14} color="#64748B" />
                    <Text fz="xs" c="dimmed" fw={500}>
                      {displayDate}
                    </Text>
                  </Group>

                  {album.description ? (
                    <Text fz="xs" c="dimmed" lineClamp={2} style={{ minHeight: 32 }}>
                      {album.description}
                    </Text>
                  ) : (
                    <Box style={{ minHeight: 32 }} />
                  )}
                </Stack>

                <Divider my="sm" />

                <Flex justify="space-between" align="center">
                  <Button
                    size="xs"
                    color="teal"
                    variant="light"
                    leftSection={<IconEye size={14} />}
                    onClick={() => {
                      setSelectedAlbum(album);
                      openView();
                    }}
                  >
                    View Album
                  </Button>

                  <Group gap={4}>
                    <Tooltip label={album.status === "PUBLISHED" ? "Unpublish Album" : "Publish to Parents"}>
                      <ActionIcon
                        variant="subtle"
                        color={album.status === "PUBLISHED" ? "green" : "gray"}
                        onClick={() => handleToggleStatus(album)}
                      >
                        {album.status === "PUBLISHED" ? <IconWorld size={18} /> : <IconLock size={18} />}
                      </ActionIcon>
                    </Tooltip>

                    <Tooltip label="Delete Album">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => handleDeleteAlbum(album._id, album.title)}
                      >
                        <IconTrash size={18} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Flex>
              </Card>
            );
          })}
        </SimpleGrid>
      )}

      {/* ───────────────── MODAL: CREATE EVENT ALBUM ───────────────── */}
      <Modal
        opened={createOpened}
        onClose={closeCreate}
        title={<Text fw={700} fz="lg">Create New Event Album</Text>}
        size="lg"
        centered
      >
        <Stack gap="md" pos="relative">
          <LoadingOverlay visible={isSubmitting} overlayProps={{ blur: 1 }} />
          {isSubmitting && (
            <Box mb="xs">
              <Text fz="xs" c="dimmed" mb={4}>Uploading photographs to secure storage...</Text>
              <Progress value={uploadProgress} animated color="teal" />
            </Box>
          )}

          <TextInput
            label="Event / Function Name"
            placeholder="e.g. Annual Function 2026, Sports Day, Science Exhibition"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Grid gutter="sm">
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <DatePickerInput
                label="Event Date"
                value={eventDate}
                onChange={setEventDate}
                leftSection={<IconCalendar size={16} />}
                clearable={false}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <TextInput
                label="Social Media Link (Optional)"
                placeholder="https://instagram.com/p/... or YouTube"
                value={socialLink}
                onChange={(e) => setSocialLink(e.target.value)}
                leftSection={<IconLink size={16} />}
              />
            </Grid.Col>
          </Grid>

          <Textarea
            label="Short Description (Optional)"
            placeholder="Highlights of the event, winners, special guests..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            minRows={2}
          />

          {/* Cover Photo */}
          <Box>
            <Text fz="xs" fw={600} mb={4}>Cover Photograph</Text>
            <FileInput
              placeholder="Select cover photo"
              accept="image/*"
              value={coverFile}
              onChange={handleCoverSelect}
              leftSection={<IconPhoto size={16} />}
            />
            {coverPreview && (
              <Box mt="xs" pos="relative" w={140} h={90}>
                <Image src={coverPreview} w={140} h={90} radius="md" fit="cover" alt="Cover Preview" />
                <ActionIcon
                  size="xs"
                  color="red"
                  variant="filled"
                  pos="absolute"
                  top={4}
                  right={4}
                  onClick={() => {
                    setCoverFile(null);
                    setCoverPreview("");
                  }}
                >
                  <IconX size={12} />
                </ActionIcon>
              </Box>
            )}
          </Box>

          {/* Multiple Photos Dropzone / Input */}
          <Box>
            <Text fz="xs" fw={600} mb={4}>
              Upload Event Photographs (Multiple Selection Supported)
            </Text>
            <Button
              variant="light"
              color="teal"
              component="label"
              leftSection={<IconUpload size={16} />}
            >
              Choose Photos (Hold Ctrl/Cmd to select multiple)
              <input
                type="file"
                multiple
                accept="image/*"
                hidden
                onChange={handlePhotosSelect}
              />
            </Button>
            <Text fz="xs" c="dimmed" mt={4}>
              Selected: {selectedPhotos.length} photographs
            </Text>

            {photoPreviews.length > 0 && (
              <ScrollArea h={120} mt="xs" p="xs" bg="#f8fafc" style={{ borderRadius: 8 }}>
                <Group gap="xs">
                  {photoPreviews.map((url, idx) => (
                    <Box key={idx} pos="relative" w={80} h={80}>
                      <Image src={url} w={80} h={80} radius="sm" fit="cover" alt={`Preview ${idx}`} />
                      <ActionIcon
                        size="xs"
                        color="red"
                        variant="filled"
                        pos="absolute"
                        top={2}
                        right={2}
                        onClick={() => handleRemoveSelectedPhoto(idx)}
                      >
                        <IconX size={10} />
                      </ActionIcon>
                    </Box>
                  ))}
                </Group>
              </ScrollArea>
            )}
          </Box>

          <Switch
            label="Publish to Parents Immediately"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.currentTarget.checked)}
            color="teal"
          />

          <Divider my="xs" />

          <Group justify="flex-end">
            <Button variant="default" onClick={closeCreate}>
              Cancel
            </Button>
            <Button color="teal" onClick={handleCreateAlbum} loading={isSubmitting}>
              Create & Upload Album
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* ───────────────── MODAL: VIEW ALBUM & PHOTOS ───────────────── */}
      <Modal
        opened={viewOpened}
        onClose={closeView}
        title={
          <Group gap="xs">
            <Title order={4} c="#1e293b">
              {selectedAlbum?.title}
            </Title>
            <Badge color="teal" size="sm">
              {selectedAlbum?.photos?.length || 0} Photos
            </Badge>
          </Group>
        }
        size="xl"
        centered
      >
        {selectedAlbum && (
          <Stack gap="md">
            {/* Album details banner */}
            <Paper p="sm" bg="#f8fafc" radius="md" withBorder>
              <Flex justify="space-between" align="center" wrap="wrap" gap="xs">
                <Box>
                  <Group gap="xs">
                    <IconCalendar size={14} color="#64748B" />
                    <Text fz="xs" c="dimmed">
                      {selectedAlbum.eventDate
                        ? new Date(selectedAlbum.eventDate).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "Event Date"}
                    </Text>
                  </Group>
                  {selectedAlbum.description && (
                    <Text fz="xs" c="#334155" mt={4}>
                      {selectedAlbum.description}
                    </Text>
                  )}
                  {selectedAlbum.url && (
                    <Group gap={4} mt={4}>
                      <IconLink size={12} color="#0284C7" />
                      <Text
                        fz="xs"
                        c="blue"
                        component="a"
                        href={selectedAlbum.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open Event Link
                      </Text>
                    </Group>
                  )}
                </Box>

                <Button
                  size="xs"
                  color="teal"
                  variant="outline"
                  leftSection={<IconUpload size={14} />}
                  onClick={openAddPhotos}
                >
                  Add More Photos
                </Button>
              </Flex>
            </Paper>

            {/* Photos Grid */}
            {(!selectedAlbum.photos || selectedAlbum.photos.length === 0) ? (
              <Box p="xl" ta="center">
                <Text c="dimmed">No photographs uploaded for this event.</Text>
                <Button size="xs" color="teal" variant="light" mt="sm" onClick={openAddPhotos}>
                  Upload Photographs
                </Button>
              </Box>
            ) : (
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="xs">
                {selectedAlbum.photos.map((photoUrl, idx) => (
                  <Card key={idx} p={4} radius="sm" withBorder pos="relative" style={{ overflow: "hidden" }}>
                    <Image
                      src={photoUrl}
                      height={120}
                      radius="sm"
                      alt={`Photo ${idx + 1}`}
                      fit="cover"
                      style={{ cursor: "pointer" }}
                      onClick={() => setPreviewPhotoIndex(idx)}
                    />
                    <ActionIcon
                      size="sm"
                      color="dark"
                      variant="filled"
                      pos="absolute"
                      bottom={8}
                      right={8}
                      style={{ opacity: 0.85 }}
                      onClick={() => handleDownloadPhoto(photoUrl, idx)}
                    >
                      <IconDownload size={14} />
                    </ActionIcon>
                  </Card>
                ))}
              </SimpleGrid>
            )}

            <Group justify="flex-end" mt="md">
              <Button variant="default" onClick={closeView}>
                Close
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>

      {/* ───────────────── MODAL: FULL-SCREEN HIGH-RES PREVIEW ───────────────── */}
      <Modal
        opened={previewPhotoIndex !== null}
        onClose={() => setPreviewPhotoIndex(null)}
        size="lg"
        centered
        withCloseButton={false}
        styles={{ body: { padding: 8 } }}
      >
        {previewPhotoIndex !== null && selectedAlbum && selectedAlbum.photos && (
          <Box pos="relative" ta="center">
            <Image
              src={selectedAlbum.photos[previewPhotoIndex]}
              fit="contain"
              h={450}
              radius="md"
              alt="High Res Preview"
            />

            <Flex justify="space-between" align="center" mt="xs" px="xs">
              <Button
                size="xs"
                variant="subtle"
                leftSection={<IconChevronLeft size={16} />}
                disabled={previewPhotoIndex === 0}
                onClick={() => setPreviewPhotoIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev))}
              >
                Previous
              </Button>

              <Text fz="xs" c="dimmed">
                {previewPhotoIndex + 1} of {selectedAlbum.photos.length}
              </Text>

              <Button
                size="xs"
                variant="subtle"
                rightSection={<IconChevronRight size={16} />}
                disabled={previewPhotoIndex === selectedAlbum.photos.length - 1}
                onClick={() =>
                  setPreviewPhotoIndex((prev) =>
                    prev !== null && prev < selectedAlbum.photos!.length - 1 ? prev + 1 : prev
                  )
                }
              >
                Next
              </Button>
            </Flex>

            <Group justify="center" mt="xs" gap="sm">
              <Button
                size="xs"
                color="teal"
                leftSection={<IconDownload size={14} />}
                onClick={() => handleDownloadPhoto(selectedAlbum.photos![previewPhotoIndex], previewPhotoIndex)}
              >
                Download Photograph
              </Button>
              <Button size="xs" variant="default" onClick={() => setPreviewPhotoIndex(null)}>
                Close Preview
              </Button>
            </Group>
          </Box>
        )}
      </Modal>

      {/* ───────────────── MODAL: ADD MORE PHOTOS TO ALBUM ───────────────── */}
      <Modal
        opened={addPhotosOpened}
        onClose={closeAddPhotos}
        title={<Text fw={700}>Add More Photos to "{selectedAlbum?.title}"</Text>}
        centered
      >
        <Stack gap="md" pos="relative">
          <LoadingOverlay visible={isAddingPhotos} overlayProps={{ blur: 1 }} />
          <Button variant="light" color="teal" component="label" leftSection={<IconUpload size={16} />}>
            Choose More Photos
            <input
              type="file"
              multiple
              accept="image/*"
              hidden
              onChange={(e) => {
                if (e.target.files) {
                  const arr = Array.from(e.target.files);
                  setMorePhotos((prev) => [...prev, ...arr]);
                  setMorePhotoPreviews((prev) => [...prev, ...arr.map((f) => URL.createObjectURL(f))]);
                }
              }}
            />
          </Button>

          <Text fz="xs" c="dimmed">
            Selected: {morePhotos.length} new photographs
          </Text>

          {morePhotoPreviews.length > 0 && (
            <ScrollArea h={100} p="xs" bg="#f8fafc" style={{ borderRadius: 8 }}>
              <Group gap="xs">
                {morePhotoPreviews.map((url, idx) => (
                  <Box key={idx} pos="relative" w={70} h={70}>
                    <Image src={url} w={70} h={70} radius="sm" fit="cover" alt={`More ${idx}`} />
                    <ActionIcon
                      size="xs"
                      color="red"
                      variant="filled"
                      pos="absolute"
                      top={2}
                      right={2}
                      onClick={() => {
                        setMorePhotos((prev) => prev.filter((_, i) => i !== idx));
                        setMorePhotoPreviews((prev) => prev.filter((_, i) => i !== idx));
                      }}
                    >
                      <IconX size={10} />
                    </ActionIcon>
                  </Box>
                ))}
              </Group>
            </ScrollArea>
          )}

          <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={closeAddPhotos}>
              Cancel
            </Button>
            <Button
              color="teal"
              disabled={morePhotos.length === 0}
              loading={isAddingPhotos}
              onClick={handleUploadMorePhotos}
            >
              Upload & Append
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
}
