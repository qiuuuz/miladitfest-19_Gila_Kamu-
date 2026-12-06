"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  Edit3,
  ExternalLink,
  FileText,
  ImagePlus,
  Lock,
  LogOut,
  MapPin,
  Plus,
  Radio,
  Save,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Video,
  X,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { useStoreHydrated } from "@/lib/use-hydrated";
import { PEKANBARU_DISTRICTS } from "@/lib/seed-data";
import {
  isCommunityAdminRole,
  type CommunityDocument,
  type CommunityEvent,
  type EventStatus,
  type EventType,
} from "@/domain/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { cn, compressImageFileToDataUrl, formatDateId, formatRupiah } from "@/lib/utils";

const LocationMapPicker = dynamic(
  () => import("@/components/map/LocationMapPicker").then((m) => m.LocationMapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="h-44 w-full rounded-2xl bg-[var(--bg-muted)] border border-[var(--line-200)] animate-pulse" />
    ),
  }
);

export default function CommunityAdminDashboardPage() {
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const { toast } = useToast();

  const currentUser = useBlocorexStore((s) => s.currentUser);
  const logout = useBlocorexStore((s) => s.logout);
  const upgradeToCommunityAdmin = useBlocorexStore((s) => s.upgradeToCommunityAdmin);
  const communities = useBlocorexStore((s) => s.communities);
  const categories = useBlocorexStore((s) => s.categories);
  const events = useBlocorexStore((s) => s.events);
  const eventRegistrations = useBlocorexStore((s) => s.eventRegistrations);
  const saveCommunity = useBlocorexStore((s) => s.saveCommunity);
  const saveEvent = useBlocorexStore((s) => s.saveEvent);
  const deleteEvent = useBlocorexStore((s) => s.deleteEvent);
  const updateEventRegistrationStatus = useBlocorexStore(
    (s) => s.updateEventRegistrationStatus
  );

  // Strictly scope communities to the logged-in Admin Komunitas
  const myCommunities = useMemo(() => {
    if (!currentUser || !isCommunityAdminRole(currentUser.role)) return [];
    const emailLower = currentUser.email.toLowerCase();
    return communities.filter(
      (c) =>
        c.organizerId === currentUser.id ||
        c.contactEmail.toLowerCase() === emailLower
    );
  }, [communities, currentUser]);

  const [selectedCommunityId, setSelectedCommunityId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"events" | "registrants" | "profile">("events");
  const [noteById, setNoteById] = useState<Record<string, string>>({});

  // Event modal state
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | undefined>(undefined);
  const [evTitle, setEvTitle] = useState("");
  const [evType, setEvType] = useState<EventType>("Workshop");
  const [evDate, setEvDate] = useState("2026-06-20");
  const [evTime, setEvTime] = useState("09.00 - 12.00 WIB");
  const [evVenue, setEvVenue] = useState("");
  const [evDistrict, setEvDistrict] = useState<string>(PEKANBARU_DISTRICTS[0]);
  const [evMode, setEvMode] = useState<"Luring" | "Daring" | "Hibrida">("Luring");
  const [evLat, setEvLat] = useState(0.5071);
  const [evLng, setEvLng] = useState(101.4478);
  const [evOnlinePlatform, setEvOnlinePlatform] = useState("");
  const [evOnlineUrl, setEvOnlineUrl] = useState("");
  const [evCapacity, setEvCapacity] = useState(100);
  const [evIsPaid, setEvIsPaid] = useState(false);
  const [evPrice, setEvPrice] = useState(25000);
  const [evStatus, setEvStatus] = useState<EventStatus>("available");
  const [evCoverUrl, setEvCoverUrl] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evRegInfo, setEvRegInfo] = useState("");

  // New Community Modal state
  const [newCommOpen, setNewCommOpen] = useState(false);
  const [ncName, setNcName] = useState("");
  const [ncTagline, setNcTagline] = useState("");
  const [ncCategory, setNcCategory] = useState("pendidikan");
  const [ncDistrict, setNcDistrict] = useState<string>(PEKANBARU_DISTRICTS[0]);
  const [ncDesc, setNcDesc] = useState("");
  const [ncPhone, setNcPhone] = useState("");
  const [ncEmail, setNcEmail] = useState("");
  const [ncSchedule, setNcSchedule] = useState("");
  const [ncLat, setNcLat] = useState(0.5071);
  const [ncLng, setNcLng] = useState(101.4478);
  const [ncPitchDeck, setNcPitchDeck] = useState<CommunityDocument | undefined>(undefined);
  const [ncMou, setNcMou] = useState<CommunityDocument | undefined>(undefined);
  const [ncProposal, setNcProposal] = useState<CommunityDocument | undefined>(undefined);
  const [ncPitchUrl, setNcPitchUrl] = useState("");
  const [ncMouUrl, setNcMouUrl] = useState("");
  const [ncProposalUrl, setNcProposalUrl] = useState("");

  const activeCommunity = useMemo(
    () =>
      myCommunities.find((c) => c.id === selectedCommunityId) || myCommunities[0] || null,
    [myCommunities, selectedCommunityId]
  );

  const [profName, setProfName] = useState("");
  const [profTagline, setProfTagline] = useState("");
  const [profDesc, setProfDesc] = useState("");
  const [profVision, setProfVision] = useState("");
  const [profMissionsText, setProfMissionsText] = useState("");
  const [profTagsText, setProfTagsText] = useState("");
  const [profCat, setProfCat] = useState("pendidikan");
  const [profDistrict, setProfDistrict] = useState<string>(PEKANBARU_DISTRICTS[0]);
  const [profAddress, setProfAddress] = useState("");
  const [profLat, setProfLat] = useState(0.5071);
  const [profLng, setProfLng] = useState(101.4478);
  const [profSchedule, setProfSchedule] = useState("");
  const [profPhone, setProfPhone] = useState("");
  const [profEmail, setProfEmail] = useState("");
  const [profCoverUrl, setProfCoverUrl] = useState("");
  const [profGalleryUrls, setProfGalleryUrls] = useState<string[]>([]);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");
  const [profInstagram, setProfInstagram] = useState("");
  const [profYoutube, setProfYoutube] = useState("");
  const [profWebsite, setProfWebsite] = useState("");
  const [profWhatsapp, setProfWhatsapp] = useState("");
  const [profPitchDeck, setProfPitchDeck] = useState<CommunityDocument | undefined>(undefined);
  const [profMou, setProfMou] = useState<CommunityDocument | undefined>(undefined);
  const [profProposal, setProfProposal] = useState<CommunityDocument | undefined>(undefined);

  useEffect(() => {
    if (activeCommunity) {
      setProfName(activeCommunity.name);
      setProfTagline(activeCommunity.tagline);
      setProfDesc(activeCommunity.description);
      setProfVision(activeCommunity.vision);
      setProfMissionsText((activeCommunity.missions || []).join("\n"));
      setProfTagsText((activeCommunity.tags || []).join(", "));
      setProfCat(activeCommunity.categorySlug);
      setProfDistrict(activeCommunity.district);
      setProfAddress(activeCommunity.address);
      setProfLat(typeof activeCommunity.lat === "number" ? activeCommunity.lat : 0.5071);
      setProfLng(typeof activeCommunity.lng === "number" ? activeCommunity.lng : 101.4478);
      setProfSchedule(activeCommunity.scheduleSummary);
      setProfPhone(activeCommunity.contactPhone);
      setProfEmail(activeCommunity.contactEmail);
      setProfCoverUrl(activeCommunity.coverUrl || "");
      setProfGalleryUrls(activeCommunity.galleryUrls || []);
      setProfInstagram(activeCommunity.socials?.instagram || "");
      setProfYoutube(activeCommunity.socials?.youtube || "");
      setProfWebsite(activeCommunity.socials?.website || "");
      setProfWhatsapp(activeCommunity.socials?.whatsapp || "");
      setProfPitchDeck(activeCommunity.verificationDocs?.pitchDeck);
      setProfMou(activeCommunity.verificationDocs?.mou);
      setProfProposal(activeCommunity.verificationDocs?.proposal);
    }
  }, [activeCommunity]);

  const communityRegistrations = useMemo(
    () => eventRegistrations.filter((er) => er.communityId === activeCommunity?.id),
    [eventRegistrations, activeCommunity?.id]
  );

  const communityEvents = useMemo(
    () => events.filter((ev) => ev.communityId === activeCommunity?.id),
    [events, activeCommunity?.id]
  );

  const isAuthorizedOrganizer = Boolean(
    currentUser && isCommunityAdminRole(currentUser.role)
  );
  const isMemberAskingToCreate = Boolean(currentUser && currentUser.role === "member");

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace("/masuk");
    } else if (hydrated && currentUser && !isAuthorizedOrganizer && !isMemberAskingToCreate) {
      router.replace("/admin");
    }
  }, [hydrated, currentUser, isAuthorizedOrganizer, isMemberAskingToCreate, router]);

  if (!hydrated || !currentUser) {
    return <div className="min-h-screen pt-28 px-6" />;
  }

  if (isMemberAskingToCreate) {
    return (
      <div className="min-h-screen pt-28 px-4 sm:px-6">
        <Modal
          isOpen={true}
          onClose={() => router.push("/komunitas")}
          title="Daftarkan Komunitas"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--brand-50)]/70 border border-[var(--brand-200)]">
              <Building2 className="w-5 h-5 text-[var(--brand-600)] shrink-0 mt-0.5" />
              <div className="text-sm text-[var(--ink-700)] leading-relaxed">
                <strong className="text-[var(--brand-950)] block mb-0.5">
                  Apakah Anda ingin mendaftarkan komunitas Anda?
                </strong>
                Dengan memilih <strong>Ya</strong>, akunmu akan diaktifkan sebagai Pengurus
                Komunitas agar dapat mengajukan profil komunitas (beserta Pitch Deck, MoU, dan
                Proposal) ke Pengurus Web.
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/komunitas")}
              >
                Tidak
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  upgradeToCommunityAdmin();
                  setNewCommOpen(true);
                  toast("Akunmu aktif sebagai Pengurus Komunitas! Silakan lengkapi pengajuan.", "success");
                }}
              >
                Ya
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    );
  }

  if (!isAuthorizedOrganizer) {
    return <div className="min-h-screen pt-28 px-6" />;
  }

  const openCreateEvent = () => {
    setEditingEventId(undefined);
    setEvTitle("");
    setEvType("Workshop");
    setEvDate("2026-06-25");
    setEvTime("09.00 - 12.00 WIB");
    setEvVenue("");
    setEvDistrict(activeCommunity?.district || PEKANBARU_DISTRICTS[0]);
    setEvMode("Luring");
    setEvLat(typeof activeCommunity?.lat === "number" ? activeCommunity.lat : 0.5071);
    setEvLng(typeof activeCommunity?.lng === "number" ? activeCommunity.lng : 101.4478);
    setEvOnlinePlatform("");
    setEvOnlineUrl("");
    setEvCapacity(100);
    setEvIsPaid(false);
    setEvPrice(25000);
    setEvStatus("available");
    setEvCoverUrl(
      activeCommunity?.coverUrl ||
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80"
    );
    setEvDesc("");
    setEvRegInfo("Terbuka gratis bagi masyarakat dan anggota baru.");
    setEventModalOpen(true);
  };

  const openEditEvent = (ev: CommunityEvent) => {
    setEditingEventId(ev.id);
    setEvTitle(ev.title);
    setEvType(ev.eventType);
    setEvDate(ev.date);
    setEvTime(ev.timeRange);
    setEvVenue(ev.venue);
    setEvDistrict(ev.district);
    setEvMode(ev.mode || "Luring");
    setEvLat(
      typeof ev.lat === "number"
        ? ev.lat
        : typeof activeCommunity?.lat === "number"
          ? activeCommunity.lat
          : 0.5071
    );
    setEvLng(
      typeof ev.lng === "number"
        ? ev.lng
        : typeof activeCommunity?.lng === "number"
          ? activeCommunity.lng
          : 101.4478
    );
    setEvOnlinePlatform(ev.onlinePlatform || "");
    setEvOnlineUrl(ev.onlineUrl || "");
    setEvCapacity(ev.capacity);
    const paid = Boolean(ev.price && ev.price > 0);
    setEvIsPaid(paid);
    setEvPrice(paid ? ev.price || 25000 : 25000);
    setEvStatus(ev.status);
    setEvCoverUrl(ev.coverUrl || "");
    setEvDesc(ev.description);
    setEvRegInfo(ev.registrationInfo);
    setEventModalOpen(true);
  };

  const handleUploadProfileCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1080, 0.8);
      setProfCoverUrl(dataUrl);
      toast("Foto sampul komunitas siap disimpan", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memproses foto", "error");
    }
  };

  const handleUploadGalleryPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    try {
      const uploaded = await Promise.all(
        files.slice(0, 4).map((f) => compressImageFileToDataUrl(f, 800, 0.75))
      );
      setProfGalleryUrls((prev) => [...prev, ...uploaded].slice(0, 8));
      toast(`${uploaded.length} foto ditambahkan ke galeri`, "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memproses foto galeri", "error");
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      toast("Masukkan URL gambar yang diawali http:// atau https://", "error");
      return;
    }
    setProfGalleryUrls((prev) => [...prev, trimmed].slice(0, 8));
    setGalleryUrlInput("");
    toast("Foto galeri ditambahkan", "success");
  };

  const handleUploadEventCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 960, 0.78);
      setEvCoverUrl(dataUrl);
      toast("Poster event berhasil dimuat", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memproses poster event", "error");
    }
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity) return;
    saveEvent({
      id: editingEventId,
      communityId: activeCommunity.id,
      title: evTitle.trim(),
      eventType: evType,
      date: evDate,
      timeRange: evTime.trim(),
      venue:
        evVenue.trim() ||
        (evMode === "Daring" ? evOnlinePlatform.trim() || "Online / Daring" : activeCommunity.address),
      district: evDistrict,
      mode: evMode,
      lat: evMode === "Daring" ? undefined : evLat,
      lng: evMode === "Daring" ? undefined : evLng,
      onlinePlatform:
        evMode === "Luring" ? undefined : evOnlinePlatform.trim() || "Zoom / Google Meet",
      onlineUrl: evMode === "Luring" ? undefined : evOnlineUrl.trim() || undefined,
      capacity: Number(evCapacity) || 100,
      price: evIsPaid ? Math.max(1000, Number(evPrice) || 25000) : 0,
      status: evStatus,
      coverUrl: evCoverUrl.trim() || undefined,
      description: evDesc.trim(),
      registrationInfo: evRegInfo.trim(),
    });
    setEventModalOpen(false);
    toast(
      editingEventId
        ? "Kegiatan diperbarui & langsung tersinkron ke halaman depan!"
        : "Kegiatan baru tayang otomatis di Beranda & halaman Event!",
      "success"
    );
  };

  const readDocumentFile = (file: File): Promise<CommunityDocument> =>
    new Promise((resolve, reject) => {
      const kb = Math.max(1, Math.round(file.size / 1024));
      const now = new Date().toISOString();
      if (file.size <= 450 * 1024) {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Gagal membaca file dokumen."));
        reader.onload = () =>
          resolve({
            fileName: file.name,
            fileSizeKb: kb,
            url: String(reader.result || ""),
            uploadedAt: now,
          });
        reader.readAsDataURL(file);
        return;
      }
      resolve({
        fileName: file.name,
        fileSizeKb: kb,
        uploadedAt: now,
      });
    });

  const handleUploadDoc = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (doc: CommunityDocument) => void,
    label: string
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const doc = await readDocumentFile(file);
      setter(doc);
      toast(`${label} (${doc.fileName}) berhasil dilampirkan`, "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : `Gagal mengunggah ${label}`, "error");
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity) return;
    if (
      activeCommunity.status === "revision" &&
      (!profPitchDeck || !profMou || !profProposal)
    ) {
      toast(
        "Mohon lengkapi ketiga dokumen wajib (Pitch Deck, MoU, dan Proposal) sebelum kirim ulang",
        "error"
      );
      return;
    }
    const parsedMissions = profMissionsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const parsedTags = profTagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    saveCommunity({
      id: activeCommunity.id,
      name: profName.trim(),
      tagline: profTagline.trim(),
      description: profDesc.trim(),
      vision: profVision.trim(),
      missions: parsedMissions.length > 0 ? parsedMissions : activeCommunity.missions,
      tags: parsedTags.length > 0 ? parsedTags : activeCommunity.tags,
      categorySlug: profCat,
      district: profDistrict,
      address: profAddress.trim(),
      lat: profLat,
      lng: profLng,
      scheduleSummary: profSchedule.trim(),
      contactPhone: profPhone.trim(),
      contactEmail: profEmail.trim(),
      coverUrl: profCoverUrl.trim() || activeCommunity.coverUrl,
      galleryUrls: profGalleryUrls,
      socials: {
        instagram: profInstagram.trim() || undefined,
        youtube: profYoutube.trim() || undefined,
        website: profWebsite.trim() || undefined,
        whatsapp: profWhatsapp.trim() || undefined,
      },
      verificationDocs: {
        pitchDeck: profPitchDeck,
        mou: profMou,
        proposal: profProposal,
      },
    });
    toast(
      activeCommunity.status === "revision"
        ? "Profil & dokumen wajib diperbarui lalu dikirim ulang ke antrean moderator"
        : "Profil & foto komunitas berhasil disimpan!",
      "success"
    );
  };

  const handleCreateCommunity = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const resolvedPitch: CommunityDocument | undefined =
      ncPitchDeck ||
      (ncPitchUrl.trim()
        ? { fileName: "Tautan Pitch Deck", url: ncPitchUrl.trim(), uploadedAt: now }
        : undefined);
    const resolvedMou: CommunityDocument | undefined =
      ncMou ||
      (ncMouUrl.trim()
        ? { fileName: "Tautan MoU", url: ncMouUrl.trim(), uploadedAt: now }
        : undefined);
    const resolvedProposal: CommunityDocument | undefined =
      ncProposal ||
      (ncProposalUrl.trim()
        ? { fileName: "Tautan Proposal", url: ncProposalUrl.trim(), uploadedAt: now }
        : undefined);

    if (!resolvedPitch || !resolvedMou || !resolvedProposal) {
      toast(
        "Wajib melampirkan Pitch Deck, MoU, dan Proposal (upload file atau tempel tautan) sebelum mengajukan komunitas!",
        "error"
      );
      return;
    }

    const created = saveCommunity({
      name: ncName.trim(),
      tagline: ncTagline.trim(),
      categorySlug: ncCategory,
      district: ncDistrict,
      lat: ncLat,
      lng: ncLng,
      description: ncDesc.trim(),
      contactPhone: ncPhone.trim(),
      contactEmail: ncEmail.trim() || currentUser.email,
      scheduleSummary: ncSchedule.trim() || "Sabtu sore · Pertemuan rutin",
      verificationDocs: {
        pitchDeck: resolvedPitch,
        mou: resolvedMou,
        proposal: resolvedProposal,
      },
    });
    setNewCommOpen(false);
    setNcName("");
    setNcTagline("");
    setNcDesc("");
    setNcPitchDeck(undefined);
    setNcMou(undefined);
    setNcProposal(undefined);
    setNcPitchUrl("");
    setNcMouUrl("");
    setNcProposalUrl("");
    setSelectedCommunityId(created.id);
    toast("Komunitas & dokumen wajib (Pitch Deck, MoU, Proposal) dikirim ke Pengurus Web", "success");
  };

  const isPaidEventLocked = (ev: CommunityEvent) =>
    Boolean(
      ev.price &&
        ev.price > 0 &&
        (ev.registeredCount > 0 ||
          eventRegistrations.some(
            (r) => r.eventId === ev.id && r.paymentStatus === "paid" && r.status !== "cancelled"
          ))
    );

  const editingEventTarget = editingEventId
    ? events.find((e) => e.id === editingEventId)
    : undefined;
  const editingEventLocked = editingEventTarget ? isPaidEventLocked(editingEventTarget) : false;

  const pendingRegCount = communityRegistrations.filter((r) => r.status === "pending").length;

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Admin Komunitas (hanya menampilkan komunitas miliknya sendiri) */}
        <header className="card-surface rounded-3xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--ink-500)] mb-1">
              <span className="font-semibold text-[var(--brand-600)]">Admin Komunitas</span>
              <span>·</span>
              <span>{currentUser.name}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--emerald-50)] text-[var(--emerald-600)] font-medium">
                <Radio className="w-3 h-3" />
                Auto-update aktif
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--brand-950)]">
              {activeCommunity ? activeCommunity.name : "Daftarkan komunitasmu"}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-500)] mt-1">
              Setiap event atau perubahan yang kamu simpan otomatis tampil secara realtime di
              Beranda dan halaman Event.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {myCommunities.length > 1 && activeCommunity && (
              <select
                aria-label="Pilih komunitas milikmu"
                value={activeCommunity.id}
                onChange={(e) => setSelectedCommunityId(e.target.value)}
                className="h-10 px-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-300)] text-xs sm:text-sm font-semibold text-[var(--brand-950)]"
              >
                {myCommunities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}

            <Button variant="primary" size="sm" onClick={() => setNewCommOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Komunitas baru</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                logout();
                toast("Keluar dari ruang Admin Komunitas", "info");
                router.push("/masuk");
              }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Ganti akun</span>
            </Button>
          </div>
        </header>

        {!activeCommunity ? (
          <div className="card-surface rounded-3xl p-10 text-center space-y-4">
            <Building2 className="w-10 h-10 text-[var(--brand-600)] mx-auto" />
            <h2 className="font-display font-bold text-xl text-[var(--brand-950)]">
              Kamu belum memiliki profil komunitas terdaftar
            </h2>
            <p className="text-sm text-[var(--ink-500)] max-w-md mx-auto">
              Ajukan profil komunitas pertamamu untuk ditinjau Moderator platform sebelum tayang di
              direktori publik.
            </p>
            <Button variant="primary" onClick={() => setNewCommOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Ajukan profil komunitas</span>
            </Button>
          </div>
        ) : activeCommunity.status === "pending" || activeCommunity.status === "suspended" ? (
          /* KUNCI PENUH: Komunitas belum di-ACC atau sedang ditangguhkan -> tidak bisa melakukan aksi apa pun */
          <div className="card-surface rounded-3xl p-7 sm:p-10 max-w-2xl mx-auto text-center space-y-5">
            <div
              className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center mx-auto",
                activeCommunity.status === "pending"
                  ? "bg-[var(--amber-50)] text-[var(--amber-600)]"
                  : "bg-[var(--rose-50)] text-[var(--rose-600)]"
              )}
            >
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <Chip
                variant={activeCommunity.status === "pending" ? "amber" : "rose"}
                size="sm"
              >
                {activeCommunity.status === "pending"
                  ? "Menunggu Persetujuan Moderator / Admin"
                  : "Akses Komunitas Ditangguhkan"}
              </Chip>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--brand-950)]">
                {activeCommunity.status === "pending"
                  ? `${activeCommunity.name} belum di-ACC`
                  : `${activeCommunity.name} sedang ditangguhkan`}
              </h2>
              <p className="text-sm text-[var(--ink-700)] leading-relaxed max-w-lg mx-auto">
                {activeCommunity.status === "pending"
                  ? "Selama pengajuan komunitas belum disetujui oleh Moderator atau Admin platform, seluruh fitur operasional dikunci. Halaman ini akan terbuka otomatis begitu pengajuanmu di-ACC."
                  : "Komunitas ini sedang ditangguhkan sementara oleh tim moderator sehingga seluruh fitur pengelolaan dinonaktifkan."}
              </p>
              {activeCommunity.reviewNote && (
                <p className="text-xs font-medium text-[var(--rose-600)] bg-[var(--rose-50)] border border-[var(--rose-100)] rounded-xl p-3 max-w-md mx-auto">
                  Catatan Moderator: &ldquo;{activeCommunity.reviewNote}&rdquo;
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-left">
              {[
                "Terbitkan & kelola event",
                "Kelola pendaftar event",
                "Tampil di direktori publik",
              ].map((lockedFeature) => (
                <div
                  key={lockedFeature}
                  className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)] flex items-center gap-2 text-xs text-[var(--ink-400)] select-none"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{lockedFeature}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--line-200)] text-xs text-[var(--ink-500)] flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <span>Kategori: {activeCommunity.categoryName}</span>
              <span>·</span>
              <span>Kec. {activeCommunity.district}</span>
              <span>·</span>
              <span>Kontak: {activeCommunity.contactPhone}</span>
            </div>
          </div>
        ) : activeCommunity.status === "revision" ? (
          /* PERLU REVISI: Event & Anggota tetap terkunci penuh, hanya boleh kirim perbaikan profil */
          <div className="space-y-5">
            <div className="rounded-2xl p-5 bg-[var(--amber-50)] border border-[var(--amber-100)] flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-[var(--amber-600)] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[var(--ink-900)] space-y-1">
                <div className="font-bold">
                  Komunitas belum di-ACC (Fitur Event &amp; Anggota masih dikunci)
                </div>
                <p className="text-[var(--ink-700)]">
                  Moderator meminta perbaikan data profil berikut sebelum menyetujui komunitasmu:
                </p>
                {activeCommunity.reviewNote && (
                  <p className="font-semibold text-[var(--amber-600)] pt-1">
                    &ldquo;{activeCommunity.reviewNote}&rdquo;
                  </p>
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveProfile}
              className="card-surface rounded-3xl p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display font-bold text-lg text-[var(--brand-950)]">
                Perbaiki &amp; kirim ulang pengajuan profil
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Nama komunitas *
                  </label>
                  <Input
                    required
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Kecamatan *
                  </label>
                  <select
                    value={profDistrict}
                    onChange={(e) => setProfDistrict(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                  >
                    {PEKANBARU_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                  Deskripsi lengkap *
                </label>
                <textarea
                  rows={3}
                  required
                  value={profDesc}
                  onChange={(e) => setProfDesc(e.target.value)}
                  className="w-full p-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    WhatsApp aktif *
                  </label>
                  <Input
                    required
                    value={profPhone}
                    onChange={(e) => setProfPhone(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Alamat titik kumpul *
                  </label>
                  <Input
                    required
                    value={profAddress}
                    onChange={(e) => setProfAddress(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Jadwal rutin *
                  </label>
                  <Input
                    required
                    value={profSchedule}
                    onChange={(e) => setProfSchedule(e.target.value)}
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-[var(--line-200)] space-y-3">
                <div>
                  <h3 className="font-display font-bold text-sm text-[var(--brand-950)]">
                    Dokumen Wajib Pengajuan (Pitch Deck, MoU &amp; Proposal) *
                  </h3>
                  <p className="text-xs text-[var(--ink-500)]">
                    Pastikan ketiga dokumen telah dilengkapi sebelum mengirim ulang ke Pengurus Web.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(
                    [
                      { key: "pitchDeck", label: "Pitch Deck *", doc: profPitchDeck, setter: setProfPitchDeck },
                      { key: "mou", label: "MoU *", doc: profMou, setter: setProfMou },
                      { key: "proposal", label: "Proposal *", doc: profProposal, setter: setProfProposal },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--brand-950)]">{item.label}</span>
                        <label className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--brand-50)] border border-[var(--brand-200)] text-[11px] font-semibold text-[var(--brand-700)] cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept=".pdf,.ppt,.pptx,.doc,.docx"
                            onChange={(ev) => handleUploadDoc(ev, item.setter, item.label)}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <div className="text-[11px] text-[var(--ink-500)] truncate">
                        {item.doc ? (
                          <span className="text-[var(--emerald-600)] font-semibold">
                            ✓ {item.doc.fileName}
                          </span>
                        ) : (
                          <span className="text-[var(--rose-600)]">Belum diunggah</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary">
                  <Save className="w-4 h-4" />
                  <span>Kirim ulang untuk di-ACC</span>
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card-surface rounded-2xl p-4">
                <div className="text-xs font-medium text-[var(--ink-500)]">Status tayang</div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="font-display font-bold text-lg text-[var(--brand-950)]">
                    {activeCommunity.status === "approved"
                      ? "Publik"
                      : activeCommunity.status === "pending"
                        ? "Ditinjau"
                        : activeCommunity.status === "revision"
                          ? "Perlu revisi"
                          : "Ditangguhkan"}
                  </span>
                  {activeCommunity.status === "approved" && (
                    <Link
                      href={`/komunitas/${activeCommunity.slug}`}
                      className="text-xs font-semibold text-[var(--brand-600)] inline-flex items-center gap-1 hover:underline"
                    >
                      <span>Lihat</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="card-surface rounded-2xl p-4">
                <div className="text-xs font-medium text-[var(--ink-500)]">Event aktif</div>
                <div className="font-display font-bold text-2xl text-[var(--brand-600)] mt-1">
                  {communityEvents.length}
                </div>
              </div>

              <div className="card-surface rounded-2xl p-4">
                <div className="text-xs font-medium text-[var(--ink-500)]">
                  Pendaftar menunggu
                </div>
                <div className="font-display font-bold text-2xl text-[var(--amber-600)] mt-1">
                  {pendingRegCount}
                </div>
              </div>

              <div className="card-surface rounded-2xl p-4">
                <div className="text-xs font-medium text-[var(--ink-500)]">Total pendaftar event</div>
                <div className="font-display font-bold text-2xl text-[var(--emerald-600)] mt-1">
                  {communityRegistrations.length}
                </div>
              </div>
            </div>

            <div className="card-surface rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto w-fit">
              <button
                type="button"
                onClick={() => setActiveTab("events")}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer",
                  activeTab === "events"
                    ? "bg-[var(--brand-600)] text-white"
                    : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                )}
              >
                <Calendar className="w-4 h-4" />
                <span>Event ({communityEvents.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("registrants")}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer",
                  activeTab === "registrants"
                    ? "bg-[var(--brand-600)] text-white"
                    : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                )}
              >
                <UserCheck className="w-4 h-4" />
                <span>Pendaftar Event ({communityRegistrations.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer",
                  activeTab === "profile"
                    ? "bg-[var(--brand-600)] text-white"
                    : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                )}
              >
                <Building2 className="w-4 h-4" />
                <span>Profil komunitas</span>
              </button>
            </div>

            {/* TAB KEGIATAN */}
            {activeTab === "events" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-lg text-[var(--brand-950)]">
                      Agenda kegiatan {activeCommunity.name}
                    </h2>
                    <p className="text-xs text-[var(--ink-500)]">
                      Tambah kegiatan baru agar langsung muncul di Beranda dan daftar Event.
                    </p>
                  </div>
                  <Button variant="primary" size="sm" onClick={openCreateEvent}>
                    <Plus className="w-4 h-4" />
                    <span>Terbitkan kegiatan baru</span>
                  </Button>
                </div>

                {communityEvents.length === 0 ? (
                  <div className="card-surface rounded-3xl p-8 text-center">
                    <p className="text-sm text-[var(--ink-500)]">
                      Belum ada kegiatan terdaftar untuk komunitas ini.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {communityEvents.map((ev) => {
                      const lockedPaid = isPaidEventLocked(ev);
                      return (
                        <div
                          key={ev.id}
                          className="card-surface rounded-2xl overflow-hidden flex flex-col justify-between"
                        >
                          <div>
                            {ev.coverUrl && (
                              <div className="relative h-32 bg-[var(--bg-muted)] overflow-hidden">
                                <img
                                  src={ev.coverUrl}
                                  alt={ev.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            <div className="p-5 pb-3">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <Chip variant="brand" size="sm">
                                {ev.eventType}
                              </Chip>
                              <Chip
                                variant={
                                  ev.status === "available"
                                    ? "emerald"
                                    : ev.status === "upcoming"
                                      ? "cyan"
                                      : "neutral"
                                }
                                size="sm"
                              >
                                {ev.status === "available"
                                  ? "Tersedia"
                                  : ev.status === "upcoming"
                                    ? "Segera hadir"
                                    : "Berakhir"}
                              </Chip>
                              <Chip
                                variant={ev.price && ev.price > 0 ? "amber" : "emerald"}
                                size="sm"
                              >
                                {formatRupiah(ev.price)}
                              </Chip>
                              {lockedPaid && (
                                <span
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--brand-50)] border border-[var(--brand-200)] text-[11px] font-semibold text-[var(--brand-700)]"
                                  title="Sudah ada peserta berbayar — event tidak dapat dibatalkan sepihak"
                                >
                                  <Lock className="w-3 h-3" />
                                  Dilindungi
                                </span>
                              )}
                            </div>
                            <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                              {ev.title}
                            </h3>
                            <p className="text-xs text-[var(--ink-500)] mt-1">
                              {formatDateId(ev.date)} · {ev.timeRange} · {ev.venue}
                            </p>
                            <p className="text-xs text-[var(--ink-700)] mt-2 line-clamp-2">
                              {ev.description}
                            </p>
                            </div>
                          </div>

                          <div className="px-5 py-3 border-t border-[var(--line-200)] flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[var(--ink-500)]">
                              Peserta: {ev.registeredCount}/{ev.capacity}
                            </span>
                            <div className="flex items-center gap-2">
                              <Button size="sm" variant="outline" onClick={() => openEditEvent(ev)}>
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Ubah</span>
                              </Button>
                              {lockedPaid ? (
                                <span
                                  className="inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--line-200)] text-[11px] font-semibold text-[var(--ink-400)] select-none"
                                  title="Event berbayar yang sudah memiliki peserta bayar tidak dapat dibatalkan sepihak"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Terkunci</span>
                                </span>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    const ok = deleteEvent(ev.id);
                                    if (!ok) {
                                      toast(
                                        "Event berbayar dengan peserta lunas tidak dapat dibatalkan sepihak",
                                        "error"
                                      );
                                      return;
                                    }
                                    toast("Kegiatan dihapus", "info");
                                  }}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB PENDAFTAR EVENT */}
            {activeTab === "registrants" && (
              <div className="space-y-4">
                {communityRegistrations.length === 0 ? (
                  <div className="card-surface rounded-3xl p-10 text-center">
                    <Users className="w-9 h-9 text-[var(--brand-400)] mx-auto mb-2" />
                    <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                      Belum ada pendaftar event
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-500)] mt-1">
                      Setiap warga yang mendaftar pada halaman detail event komunitasmu akan masuk
                      ke sini secara otomatis.
                    </p>
                  </div>
                ) : (
                  communityRegistrations.map((er) => (
                    <div key={er.id} className="card-surface rounded-2xl p-5 space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                              {er.participantName}
                            </h3>
                            <Chip
                              variant={
                                er.status === "confirmed"
                                  ? "emerald"
                                  : er.status === "cancelled"
                                    ? "rose"
                                    : "amber"
                              }
                              size="sm"
                            >
                              {er.status === "confirmed"
                                ? "Terkonfirmasi"
                                : er.status === "cancelled"
                                  ? "Dibatalkan"
                                  : "Menunggu"}
                            </Chip>
                            {er.paymentStatus === "paid" ? (
                              <Chip variant="brand" size="sm">
                                Lunas · {formatRupiah(er.paidAmount)}
                              </Chip>
                            ) : (
                              <Chip variant="neutral" size="sm">
                                Gratis · Auto-ACC
                              </Chip>
                            )}
                          </div>
                          <div className="text-xs font-semibold text-[var(--brand-600)] mt-1">
                            Event: {er.eventTitle}
                          </div>
                          <div className="text-xs font-medium text-[var(--ink-700)] mt-0.5">
                            Kontak: {er.contact}
                          </div>
                          <div className="text-[11px] text-[var(--ink-400)] mt-0.5">
                            Mendaftar {formatDateId(er.createdAt)}
                            {er.invoiceCode ? ` · Invoice ${er.invoiceCode}` : ""}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {er.paymentStatus === "paid" ? (
                            <>
                              <span
                                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[var(--emerald-50)] border border-[var(--emerald-100)] text-xs font-semibold text-[var(--emerald-600)]"
                                title="Tiket berbayar lunas tidak dapat dibatalkan sepihak oleh pengurus"
                              >
                                <Lock className="w-3.5 h-3.5" />
                                <span>Tiket Lunas · Terkunci</span>
                              </span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  updateEventRegistrationStatus(
                                    er.id,
                                    "confirmed",
                                    noteById[er.id] ||
                                      er.organizerNote ||
                                      "Pembayaran terverifikasi otomatis · Tiket aktif."
                                  );
                                  toast(`Catatan untuk ${er.participantName} disimpan`, "success");
                                }}
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Simpan catatan</span>
                              </Button>
                            </>
                          ) : (
                            <>
                              {er.status !== "confirmed" && (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => {
                                    updateEventRegistrationStatus(
                                      er.id,
                                      "confirmed",
                                      noteById[er.id] ||
                                        "Terkonfirmasi otomatis (siapa cepat dia dapat)."
                                    );
                                    toast(
                                      `Pendaftaran ${er.participantName} dikonfirmasi`,
                                      "success"
                                    );
                                  }}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Konfirmasi</span>
                                </Button>
                              )}

                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  updateEventRegistrationStatus(
                                    er.id,
                                    er.status,
                                    noteById[er.id] ?? er.organizerNote ?? ""
                                  );
                                  toast(`Catatan untuk ${er.participantName} disimpan`, "success");
                                }}
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Simpan catatan</span>
                              </Button>

                              {er.status !== "cancelled" && (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    updateEventRegistrationStatus(
                                      er.id,
                                      "cancelled",
                                      noteById[er.id] || "Pendaftaran dibatalkan atas permintaan."
                                    );
                                    toast(`Pendaftaran ${er.participantName} dibatalkan`, "info");
                                  }}
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Batalkan</span>
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {er.notes && (
                        <p className="text-xs sm:text-sm text-[var(--ink-700)] bg-[var(--bg-canvas)] p-3.5 rounded-xl border border-[var(--line-200)]">
                          &ldquo;{er.notes}&rdquo;
                        </p>
                      )}

                      <Input
                        value={noteById[er.id] ?? er.organizerNote ?? ""}
                        onChange={(e) =>
                          setNoteById((prev) => ({ ...prev, [er.id]: e.target.value }))
                        }
                        placeholder="Catatan konfirmasi opsional untuk peserta..."
                        className="h-9 text-xs"
                      />
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB PROFIL KOMUNITAS */}
            {activeTab === "profile" && (
              <form
                onSubmit={handleSaveProfile}
                className="card-surface rounded-3xl p-6 sm:p-8 space-y-6"
              >
                {/* Foto Sampul Komunitas */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-sm text-[var(--brand-950)]">
                        Foto sampul komunitas
                      </h3>
                      <p className="text-xs text-[var(--ink-500)]">
                        Tampil di kartu direktori /komunitas dan header halaman profil komunitasmu.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[var(--brand-50)] border border-[var(--brand-200)] text-xs font-semibold text-[var(--brand-700)] hover:bg-[var(--brand-100)] transition-colors cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadProfileCover}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="relative h-44 sm:h-52 rounded-2xl overflow-hidden bg-[var(--bg-muted)] border border-[var(--line-200)]">
                    {profCoverUrl ? (
                      <img
                        src={profCoverUrl}
                        alt={profName || "Sampul komunitas"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-[var(--ink-400)]">
                        Belum ada foto sampul
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--ink-500)] mb-1">
                      Atau tempel URL foto sampul
                    </label>
                    <Input
                      value={profCoverUrl.startsWith("data:") ? "" : profCoverUrl}
                      onChange={(e) => setProfCoverUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--line-200)]">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Nama komunitas *
                    </label>
                    <Input
                      required
                      value={profName}
                      onChange={(e) => setProfName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Kategori *
                    </label>
                    <select
                      value={profCat}
                      onChange={(e) => setProfCat(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.slug}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Ringkasan singkat *
                  </label>
                  <Input
                    required
                    value={profTagline}
                    onChange={(e) => setProfTagline(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Deskripsi lengkap *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={profDesc}
                    onChange={(e) => setProfDesc(e.target.value)}
                    className="w-full p-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Visi komunitas
                    </label>
                    <Input value={profVision} onChange={(e) => setProfVision(e.target.value)} />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Tag / topik minat (pisahkan dengan koma)
                    </label>
                    <Input
                      value={profTagsText}
                      onChange={(e) => setProfTagsText(e.target.value)}
                      placeholder="Literasi, Relawan, Diskusi"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Misi komunitas (satu misi per baris)
                  </label>
                  <textarea
                    rows={3}
                    value={profMissionsText}
                    onChange={(e) => setProfMissionsText(e.target.value)}
                    placeholder="Tulis setiap poin misi pada baris baru..."
                    className="w-full p-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Kecamatan *
                    </label>
                    <select
                      value={profDistrict}
                      onChange={(e) => setProfDistrict(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                    >
                      {PEKANBARU_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      WhatsApp pengurus *
                    </label>
                    <Input
                      required
                      value={profPhone}
                      onChange={(e) => setProfPhone(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Email komunitas *
                    </label>
                    <Input
                      type="email"
                      required
                      value={profEmail}
                      onChange={(e) => setProfEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Alamat titik kumpul
                    </label>
                    <Input
                      value={profAddress}
                      onChange={(e) => setProfAddress(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Jadwal rutin
                    </label>
                    <Input
                      value={profSchedule}
                      onChange={(e) => setProfSchedule(e.target.value)}
                    />
                  </div>
                </div>

                {/* Titik Lokasi Komunitas pada Peta Pekanbaru */}
                <div className="pt-4 border-t border-[var(--line-200)] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-sm text-[var(--brand-950)] inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[var(--brand-600)]" />
                        <span>Titik lokasi komunitas di peta Pekanbaru</span>
                      </h3>
                      <p className="text-xs text-[var(--ink-500)]">
                        Klik peta atau geser pin untuk menentukan posisi komunitasmu di Peta{" "}
                        <code>/komunitas</code>.
                      </p>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-[var(--brand-700)] bg-[var(--brand-50)] border border-[var(--brand-200)] px-2.5 py-1 rounded-lg">
                      {profLat.toFixed(5)}, {profLng.toFixed(5)}
                    </span>
                  </div>
                  <LocationMapPicker
                    lat={profLat}
                    lng={profLng}
                    label={profName || activeCommunity.name}
                    heightClass="h-56"
                    onChange={(nextLat, nextLng) => {
                      setProfLat(nextLat);
                      setProfLng(nextLng);
                    }}
                  />
                </div>

                {/* Media Sosial */}
                <div className="pt-4 border-t border-[var(--line-200)] space-y-3">
                  <h3 className="font-display font-bold text-sm text-[var(--brand-950)]">
                    Tautan media sosial &amp; kanal resmi
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                        Instagram
                      </label>
                      <Input
                        value={profInstagram}
                        onChange={(e) => setProfInstagram(e.target.value)}
                        placeholder="https://instagram.com/komunitasmu"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                        YouTube
                      </label>
                      <Input
                        value={profYoutube}
                        onChange={(e) => setProfYoutube(e.target.value)}
                        placeholder="https://youtube.com/@komunitasmu"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                        Website
                      </label>
                      <Input
                        value={profWebsite}
                        onChange={(e) => setProfWebsite(e.target.value)}
                        placeholder="https://komunitasmu.id"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                        Link WhatsApp / Grup Info
                      </label>
                      <Input
                        value={profWhatsapp}
                        onChange={(e) => setProfWhatsapp(e.target.value)}
                        placeholder="https://wa.me/62812xxxx"
                      />
                    </div>
                  </div>
                </div>

                {/* Galeri Dokumentasi Komunitas */}
                <div className="pt-4 border-t border-[var(--line-200)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-sm text-[var(--brand-950)]">
                        Galeri dokumentasi ({profGalleryUrls.length}/8)
                      </h3>
                      <p className="text-xs text-[var(--ink-500)]">
                        Foto kegiatan komunitas yang tampil di tab Galeri profil publik.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[var(--brand-50)] border border-[var(--brand-200)] text-xs font-semibold text-[var(--brand-700)] hover:bg-[var(--brand-100)] transition-colors cursor-pointer">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Upload foto galeri</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleUploadGalleryPhoto}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {profGalleryUrls.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {profGalleryUrls.map((url, idx) => (
                        <div
                          key={`${url.slice(0, 32)}-${idx}`}
                          className="relative group h-24 rounded-xl overflow-hidden border border-[var(--line-200)] bg-[var(--bg-muted)]"
                        >
                          <img
                            src={url}
                            alt={`Galeri ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setProfGalleryUrls((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Hapus foto galeri"
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center opacity-90 hover:bg-[var(--rose-600)] transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Input
                      value={galleryUrlInput}
                      onChange={(e) => setGalleryUrlInput(e.target.value)}
                      placeholder="Atau tempel URL foto galeri (https://...)"
                      className="h-9 text-xs flex-1"
                    />
                    <Button type="button" variant="outline" size="sm" onClick={handleAddGalleryUrl}>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah URL</span>
                    </Button>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" variant="primary">
                    <Save className="w-4 h-4" />
                    <span>Simpan perubahan</span>
                  </Button>
                </div>
              </form>
            )}
          </>
        )}
      </div>

      {/* Modal Tambah / Ubah Event */}
      <Modal
        isOpen={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title={editingEventId ? "Ubah kegiatan" : "Terbitkan kegiatan baru"}
      >
        <form onSubmit={handleSaveEvent} className="space-y-3.5">
          {/* Poster / Foto Cover Event */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-[var(--brand-950)]">
                Foto poster / sampul event
              </label>
              <label className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[var(--brand-50)] border border-[var(--brand-200)] text-[11px] font-semibold text-[var(--brand-700)] hover:bg-[var(--brand-100)] transition-colors cursor-pointer">
                <Upload className="w-3 h-3" />
                <span>Upload foto</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadEventCover}
                  className="sr-only"
                />
              </label>
            </div>
            {evCoverUrl && (
              <div className="relative h-28 rounded-xl overflow-hidden border border-[var(--line-200)] bg-[var(--bg-muted)]">
                <img
                  src={evCoverUrl}
                  alt={evTitle || "Poster event"}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <Input
              value={evCoverUrl.startsWith("data:") ? "" : evCoverUrl}
              onChange={(e) => setEvCoverUrl(e.target.value)}
              placeholder="Atau tempel URL foto event (https://...)"
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Judul kegiatan *
            </label>
            <Input
              required
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Contoh: Kelas Terbuka Desain Web Pekanbaru"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Jenis kegiatan
              </label>
              <select
                value={evType}
                onChange={(e) => setEvType(e.target.value as EventType)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                <option value="Seminar">Seminar</option>
                <option value="Workshop">Workshop</option>
                <option value="Aksi Sosial">Aksi Sosial</option>
                <option value="Kompetisi">Kompetisi</option>
                <option value="Acara Budaya">Acara Budaya</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Status pendaftaran
              </label>
              <select
                value={evStatus}
                onChange={(e) => setEvStatus(e.target.value as EventStatus)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                <option value="available">Tersedia</option>
                <option value="upcoming">Segera hadir</option>
                <option value="ended">Berakhir</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Tanggal *
              </label>
              <Input
                type="date"
                required
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Jam (WIB) *
              </label>
              <Input
                required
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                placeholder="09.00 - 12.00 WIB"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                {evMode === "Daring" ? "Keterangan lokasi (Opsional)" : "Tempat pelaksanaan *"}
              </label>
              <Input
                required={evMode !== "Daring"}
                value={evVenue}
                onChange={(e) => setEvVenue(e.target.value)}
                placeholder={
                  evMode === "Daring"
                    ? "Online dari Pekanbaru"
                    : "Pustaka Wilayah Soeman HS"
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Kecamatan
              </label>
              <select
                value={evDistrict}
                onChange={(e) => setEvDistrict(e.target.value)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                {PEKANBARU_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Pelaksanaan
              </label>
              <select
                value={evMode}
                onChange={(e) => setEvMode(e.target.value as "Luring" | "Daring" | "Hibrida")}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                <option value="Luring">Luring (Offline)</option>
                <option value="Daring">Daring (Online)</option>
                <option value="Hibrida">Hibrida</option>
              </select>
            </div>
          </div>

          {/* Platform Daring (tampil jika Daring atau Hibrida) */}
          {(evMode === "Daring" || evMode === "Hibrida") && (
            <div className="p-3.5 rounded-2xl bg-[var(--brand-50)]/60 border border-[var(--brand-200)] space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-950)]">
                <Video className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                <span>Informasi Platform Daring</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--brand-950)] mb-1">
                    Platform daring *
                  </label>
                  <Input
                    required
                    value={evOnlinePlatform}
                    onChange={(e) => setEvOnlinePlatform(e.target.value)}
                    placeholder="Contoh: Zoom Meeting / Google Meet / Discord"
                    className="h-9 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--brand-950)] mb-1">
                    Tautan rapat (Opsional)
                  </label>
                  <Input
                    value={evOnlineUrl}
                    onChange={(e) => setEvOnlineUrl(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="h-9 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Peta Lokasi Acara (tampil jika Luring atau Hibrida) */}
          {(evMode === "Luring" || evMode === "Hibrida") && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[var(--brand-950)] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                  <span>Pin lokasi acara di peta</span>
                </label>
                <span className="text-[11px] font-mono text-[var(--ink-500)]">
                  {evLat.toFixed(5)}, {evLng.toFixed(5)}
                </span>
              </div>
              <LocationMapPicker
                lat={evLat}
                lng={evLng}
                label={evVenue || "Lokasi Event"}
                heightClass="h-44"
                onChange={(nextLat, nextLng) => {
                  setEvLat(nextLat);
                  setEvLng(nextLng);
                }}
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Kuota peserta
              </label>
              <Input
                type="number"
                min={5}
                value={evCapacity}
                onChange={(e) => setEvCapacity(Number(e.target.value))}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Tipe tiket
              </label>
              <select
                value={evIsPaid ? "paid" : "free"}
                disabled={editingEventLocked}
                onChange={(e) => setEvIsPaid(e.target.value === "paid")}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm disabled:bg-[var(--bg-muted)] disabled:text-[var(--ink-400)] disabled:cursor-not-allowed"
              >
                <option value="free">Gratis (Auto-ACC)</option>
                <option value="paid">Berbayar</option>
              </select>
            </div>

            {evIsPaid && (
              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                  Harga tiket (Rp) *
                </label>
                <Input
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  disabled={editingEventLocked}
                  value={evPrice}
                  onChange={(e) => setEvPrice(Number(e.target.value))}
                  placeholder="25000"
                />
              </div>
            )}
          </div>

          {editingEventLocked && (
            <div className="p-3 rounded-xl bg-[var(--brand-50)] border border-[var(--brand-200)] flex items-start gap-2 text-[11px] text-[var(--brand-700)]">
              <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Sudah ada peserta yang membayar tiket. Tipe tiket &amp; harga dikunci, dan event
                tidak dapat dibatalkan sepihak.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Deskripsi kegiatan *
            </label>
            <textarea
              rows={3}
              required
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              className="w-full p-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Informasi pendaftaran &amp; kehadiran
            </label>
            <Input
              value={evRegInfo}
              onChange={(e) => setEvRegInfo(e.target.value)}
              placeholder="Contoh: Bawa laptop pribadi, e-sertifikat tersedia."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setEventModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan &amp; tayangkan
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Ajukan Komunitas Baru */}
      <Modal
        isOpen={newCommOpen}
        onClose={() => setNewCommOpen(false)}
        title="Ajukan komunitas baru"
      >
        <form onSubmit={handleCreateCommunity} className="space-y-3.5">
          <p className="text-xs text-[var(--ink-500)]">
            Pengajuan akan diperiksa terlebih dahulu oleh Moderator platform sebelum tampil di
            direktori publik.
          </p>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Nama komunitas *
            </label>
            <Input
              required
              value={ncName}
              onChange={(e) => setNcName(e.target.value)}
              placeholder="Contoh: Klub Fotografi Pekanbaru"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Kategori
              </label>
              <select
                value={ncCategory}
                onChange={(e) => setNcCategory(e.target.value)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Kecamatan
              </label>
              <select
                value={ncDistrict}
                onChange={(e) => setNcDistrict(e.target.value)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                {PEKANBARU_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Ringkasan singkat *
            </label>
            <Input
              required
              value={ncTagline}
              onChange={(e) => setNcTagline(e.target.value)}
              placeholder="Satu kalimat gambaran aktivitas komunitas"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Deskripsi kegiatan *
            </label>
            <textarea
              rows={3}
              required
              value={ncDesc}
              onChange={(e) => setNcDesc(e.target.value)}
              className="w-full p-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                WhatsApp *
              </label>
              <Input
                required
                value={ncPhone}
                onChange={(e) => setNcPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Email komunitas *
              </label>
              <Input
                type="email"
                required
                value={ncEmail || currentUser.email}
                onChange={(e) => setNcEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Jadwal rutin
            </label>
            <Input
              value={ncSchedule}
              onChange={(e) => setNcSchedule(e.target.value)}
              placeholder="Minggu pagi · Hunting & diskusi karya"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[var(--brand-950)] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                <span>Pin lokasi di peta Pekanbaru</span>
              </label>
              <span className="text-[11px] font-mono text-[var(--ink-500)]">
                {ncLat.toFixed(4)}, {ncLng.toFixed(4)}
              </span>
            </div>
            <LocationMapPicker
              lat={ncLat}
              lng={ncLng}
              label={ncName || "Komunitas Baru"}
              heightClass="h-40"
              onChange={(lat, lng) => {
                setNcLat(lat);
                setNcLng(lng);
              }}
            />
          </div>
          {/* Dokumen Wajib Pengajuan: Pitch Deck, MoU, Proposal */}
          <div className="p-3.5 rounded-2xl bg-[var(--brand-50)]/60 border border-[var(--brand-200)] space-y-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-950)]">
                <FileText className="w-4 h-4 text-[var(--brand-600)]" />
                <span>Dokumen Wajib untuk Pengurus Web *</span>
              </div>
              <p className="text-[11px] text-[var(--ink-500)] mt-0.5">
                Setiap komunitas wajib melampirkan Pitch Deck, MoU, dan Proposal (upload PDF/PPT/DOC
                atau tempel tautan Drive).
              </p>
            </div>

            {(
              [
                {
                  key: "pitch",
                  label: "1. Pitch Deck Komunitas *",
                  doc: ncPitchDeck,
                  setter: setNcPitchDeck,
                  urlVal: ncPitchUrl,
                  setUrlVal: setNcPitchUrl,
                  accept: ".pdf,.ppt,.pptx",
                  placeholder: "Atau tempel tautan Pitch Deck (Google Drive / Canva)",
                },
                {
                  key: "mou",
                  label: "2. MoU (Nota Kesepahaman) *",
                  doc: ncMou,
                  setter: setNcMou,
                  urlVal: ncMouUrl,
                  setUrlVal: setNcMouUrl,
                  accept: ".pdf,.doc,.docx",
                  placeholder: "Atau tempel tautan MoU (Google Drive / PDF)",
                },
                {
                  key: "proposal",
                  label: "3. Proposal Komunitas *",
                  doc: ncProposal,
                  setter: setNcProposal,
                  urlVal: ncProposalUrl,
                  setUrlVal: setNcProposalUrl,
                  accept: ".pdf,.doc,.docx",
                  placeholder: "Atau tempel tautan Proposal (Google Drive / PDF)",
                },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="p-2.5 rounded-xl bg-white border border-[var(--line-200)] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--brand-950)]">
                    {item.label}
                  </span>
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--brand-50)] border border-[var(--brand-200)] text-[11px] font-semibold text-[var(--brand-700)] hover:bg-[var(--brand-100)] cursor-pointer shrink-0">
                    <Upload className="w-3 h-3" />
                    <span>{item.doc ? "Ganti file" : "Upload file"}</span>
                    <input
                      type="file"
                      accept={item.accept}
                      onChange={(ev) => handleUploadDoc(ev, item.setter, item.label)}
                      className="sr-only"
                    />
                  </label>
                </div>
                {item.doc ? (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--emerald-600)] font-semibold bg-[var(--emerald-50)] px-2.5 py-1.5 rounded-lg">
                    <span className="truncate">
                      ✓ {item.doc.fileName}
                      {item.doc.fileSizeKb ? ` (${item.doc.fileSizeKb} KB)` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => item.setter(undefined)}
                      className="text-[var(--ink-500)] hover:text-[var(--rose-600)] cursor-pointer"
                      aria-label="Hapus file"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <Input
                    value={item.urlVal}
                    onChange={(e) => item.setUrlVal(e.target.value)}
                    placeholder={item.placeholder}
                    className="h-8 text-xs"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setNewCommOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Kirim pengajuan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
