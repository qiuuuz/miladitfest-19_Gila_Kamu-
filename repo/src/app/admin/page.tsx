"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Ban,
  CheckCircle2,
  ExternalLink,
  FileText,
  Flag,
  FolderKanban,
  MessageSquareWarning,
  Plus,
  Radio,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { flags } from "@/adapters/flags";
import { getRoleLabel, type CommunityStatus } from "@/domain/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Chip } from "@/components/ui/Chip";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { useToast } from "@/components/ui/Toast";
import { cn, formatDateId } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { toast } = useToast();

  const currentUser = useBlocorexStore((s) => s.currentUser);
  const communities = useBlocorexStore((s) => s.communities);
  const categories = useBlocorexStore((s) => s.categories);
  const events = useBlocorexStore((s) => s.events);
  const eventRegistrations = useBlocorexStore((s) => s.eventRegistrations);
  const reports = useBlocorexStore((s) => s.reports);
  const realtimeLogs = useBlocorexStore((s) => s.realtimeLogs);
  const lastSyncedAt = useBlocorexStore((s) => s.lastSyncedAt);

  const moderateCommunity = useBlocorexStore((s) => s.moderateCommunity);
  const saveCategory = useBlocorexStore((s) => s.saveCategory);
  const deleteCategory = useBlocorexStore((s) => s.deleteCategory);
  const updateReportStatus = useBlocorexStore((s) => s.updateReportStatus);

  const role = currentUser?.role || "moderator";
  const canManageCategories = role === "admin" || role === "developer";
  const canInspectSystem = role === "developer" || role === "admin";

  const [activeTab, setActiveTab] = useState<
    "moderation" | "categories" | "reports" | "system"
  >("moderation");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const approvedCount = communities.filter((c) => c.status === "approved").length;
  const pendingCount = communities.filter((c) => c.status === "pending").length;
  const openReportsCount = reports.filter((r) => r.status === "open").length;
  const confirmedRegCount = eventRegistrations.filter((r) => r.status === "confirmed").length;

  const filteredCommunities = useMemo(() => {
    return communities.filter((c) => {
      if (statusFilter === "all") return true;
      return c.status === statusFilter;
    });
  }, [communities, statusFilter]);

  const handleModerate = (id: string, name: string, status: CommunityStatus) => {
    const note =
      reviewNotes[id] ||
      (status === "revision"
        ? "Mohon lengkapi deskripsi jadwal rutin dan pastikan kontak pengurus aktif."
        : status === "suspended"
          ? "Informasi ditangguhkan sementara untuk pemeriksaan moderator."
          : undefined);
    moderateCommunity(id, status, note);
    const label =
      status === "approved"
        ? `${name} disetujui & tayang realtime ke direktori publik`
        : status === "revision"
          ? `Permintaan revisi dikirim ke Admin Komunitas ${name}`
          : `${name} ditangguhkan`;
    toast(label, status === "approved" ? "success" : "info");
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageCategories || !catName.trim()) return;
    saveCategory({
      name: catName.trim(),
      description: catDesc.trim() || "Ruang kolaborasi komunitas lokal",
    });
    setCatName("");
    setCatDesc("");
    toast("Kategori baru ditambahkan", "success");
  };

  return (
    <div className="pt-8 pb-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[var(--brand-950)]">
              Ruang {getRoleLabel(role)}
            </h1>
            <p className="text-sm text-[var(--ink-500)] mt-0.5">
              {role === "moderator"
                ? "Fokus verifikasi kelengkapan pengajuan komunitas dan tindak lanjut laporan warga."
                : role === "developer"
                  ? "Pemantauan sinkronisasi realtime lintas halaman, diagnostik sistem, dan bantuan moderasi."
                  : "Pengelolaan penuh moderasi komunitas, master kategori, dan kualitas ekosistem."}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[var(--line-200)] text-xs text-[var(--ink-700)] w-fit">
            <Radio className="w-3.5 h-3.5 text-[var(--emerald-600)]" />
            <span>Realtime aktif</span>
          </div>
        </header>

        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            {
              label: "Komunitas terdaftar",
              val: `${communities.length}`,
              sub: "target uji coba 30",
              accent: "text-[var(--brand-700)]",
            },
            {
              label: "Profil tayang",
              val: `${approvedCount}`,
              sub: "target 20",
              accent: "text-[var(--emerald-600)]",
            },
            {
              label: "Menunggu tinjauan",
              val: String(pendingCount),
              sub: "pengajuan",
              accent: "text-[var(--amber-600)]",
            },
            {
              label: "Kegiatan",
              val: `${events.length}`,
              sub: "target 10",
              accent: "text-[var(--brand-600)]",
            },
            {
              label: "Pendaftar event",
              val: String(eventRegistrations.length),
              sub: `${confirmedRegCount} terkonfirmasi`,
              accent: "text-[var(--cyan-600)]",
            },
            {
              label: "Laporan terbuka",
              val: String(openReportsCount),
              sub: `dari ${reports.length}`,
              accent: "text-[var(--rose-600)]",
            },
          ].map((stat) => (
            <div key={stat.label} className="card-surface rounded-2xl p-4">
              <div className="text-[11px] font-semibold text-[var(--ink-500)]">{stat.label}</div>
              <div className={cn("font-display font-extrabold text-xl mt-1", stat.accent)}>
                {stat.val}
              </div>
              <div className="text-[10px] text-[var(--ink-400)] mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </section>

        {/* Role-aware Tabs */}
        <div className="card-surface rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto w-fit max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab("moderation")}
            className={cn(
              "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap",
              activeTab === "moderation"
                ? "bg-[var(--brand-600)] text-white"
                : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
            )}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Moderasi komunitas ({communities.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reports")}
            className={cn(
              "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap",
              activeTab === "reports"
                ? "bg-[var(--brand-600)] text-white"
                : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
            )}
          >
            <Flag className="w-4 h-4" />
            <span>Laporan konten ({reports.length})</span>
          </button>

          {canManageCategories && (
            <button
              type="button"
              onClick={() => setActiveTab("categories")}
              className={cn(
                "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap",
                activeTab === "categories"
                  ? "bg-[var(--brand-600)] text-white"
                  : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
              )}
            >
              <FolderKanban className="w-4 h-4" />
              <span>Kategori ({categories.length})</span>
            </button>
          )}

          {canInspectSystem && (
            <button
              type="button"
              onClick={() => setActiveTab("system")}
              className={cn(
                "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap",
                activeTab === "system"
                  ? "bg-[var(--brand-600)] text-white"
                  : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
              )}
            >
              <Activity className="w-4 h-4" />
              <span>Sistem &amp; Realtime ({realtimeLogs.length})</span>
            </button>
          )}
        </div>

        {/* TAB MODERASI */}
        {activeTab === "moderation" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "Semua" },
                { key: "pending", label: "Menunggu tinjauan" },
                { key: "revision", label: "Perlu revisi" },
                { key: "approved", label: "Disetujui" },
                { key: "suspended", label: "Ditangguhkan" },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setStatusFilter(f.key)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer",
                    statusFilter === f.key
                      ? "bg-[var(--brand-600)] text-white border-[var(--brand-600)]"
                      : "bg-white text-[var(--ink-700)] border-[var(--line-200)] hover:border-[var(--brand-400)]"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {filteredCommunities.map((comm) => (
                <div key={comm.id} className="card-surface rounded-2xl p-5 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-bold text-base sm:text-lg text-[var(--brand-950)]">
                          {comm.name}
                        </h3>
                        <Chip
                          variant={
                            comm.status === "approved"
                              ? "emerald"
                              : comm.status === "pending"
                                ? "amber"
                                : comm.status === "revision"
                                  ? "cyan"
                                  : "rose"
                          }
                          size="sm"
                        >
                          {comm.status === "approved"
                            ? "Disetujui"
                            : comm.status === "pending"
                              ? "Menunggu tinjauan"
                              : comm.status === "revision"
                                ? "Perlu revisi"
                                : "Ditangguhkan"}
                        </Chip>
                        <Link
                          href={`/komunitas/${comm.slug}`}
                          className="text-xs font-semibold text-[var(--brand-600)] hover:underline inline-flex items-center gap-1"
                        >
                          <span>Pratinjau</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>

                      <div className="text-xs text-[var(--ink-500)]">
                        {comm.categoryName} · Kec. {comm.district} · Admin Komunitas:{" "}
                        <strong>{comm.organizerName}</strong> ({comm.contactPhone} /{" "}
                        {comm.contactEmail})
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--ink-700)] pt-1">
                        {comm.description}
                      </p>

                      {/* Kelengkapan Dokumen Wajib: Pitch Deck, MoU, Proposal */}
                      {(() => {
                        const docs = comm.verificationDocs;
                        const items = [
                          { label: "Pitch Deck", doc: docs?.pitchDeck },
                          { label: "MoU", doc: docs?.mou },
                          { label: "Proposal", doc: docs?.proposal },
                        ];
                        const readyCount = items.filter((it) => Boolean(it.doc)).length;
                        return (
                          <div className="pt-2.5 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="inline-flex items-center gap-1 font-bold text-[var(--brand-950)]">
                                <FileText className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                                Dokumen Wajib:
                              </span>
                              <span
                                className={cn(
                                  "px-2 py-0.5 rounded-full font-semibold",
                                  readyCount === 3
                                    ? "bg-[var(--emerald-50)] text-[var(--emerald-600)]"
                                    : "bg-[var(--amber-50)] text-[var(--amber-600)]"
                                )}
                              >
                                {readyCount === 3 ? "Lengkap (3/3)" : `Belum lengkap (${readyCount}/3)`}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {items.map((it) =>
                                it.doc ? (
                                  it.doc.url ? (
                                    <a
                                      key={it.label}
                                      href={it.doc.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      download={it.doc.url.startsWith("data:") ? it.doc.fileName : undefined}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--brand-50)] border border-[var(--brand-200)] text-[11px] font-semibold text-[var(--brand-700)] hover:bg-[var(--brand-100)] transition-colors"
                                    >
                                      <FileText className="w-3 h-3 shrink-0" />
                                      <span>
                                        {it.label}: {it.doc.fileName}
                                      </span>
                                      <ExternalLink className="w-3 h-3 shrink-0" />
                                    </a>
                                  ) : (
                                    <span
                                      key={it.label}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--line-200)] text-[11px] font-medium text-[var(--ink-700)]"
                                    >
                                      <FileText className="w-3 h-3 text-[var(--emerald-600)] shrink-0" />
                                      <span>
                                        {it.label}: {it.doc.fileName}
                                        {it.doc.fileSizeKb ? ` (${it.doc.fileSizeKb} KB)` : ""}
                                      </span>
                                    </span>
                                  )
                                ) : (
                                  <span
                                    key={it.label}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--rose-50)] border border-[var(--rose-100)] text-[11px] font-semibold text-[var(--rose-600)]"
                                  >
                                    {it.label}: Belum dilampirkan
                                  </span>
                                )
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleModerate(comm.id, comm.name, "approved")}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Setujui</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleModerate(comm.id, comm.name, "revision")}
                      >
                        <MessageSquareWarning className="w-3.5 h-3.5" />
                        <span>Minta revisi</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleModerate(comm.id, comm.name, "suspended")}
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Tangguhkan</span>
                      </Button>
                    </div>
                  </div>

                  <Input
                    value={reviewNotes[comm.id] ?? comm.reviewNote ?? ""}
                    onChange={(e) =>
                      setReviewNotes((prev) => ({ ...prev, [comm.id]: e.target.value }))
                    }
                    placeholder="Catatan untuk Admin Komunitas saat meminta revisi atau penangguhan..."
                    className="h-9 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB KATEGORI (Khusus Admin Platform & Developer) */}
        {activeTab === "categories" && canManageCategories && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddCategory}
              className="lg:col-span-4 lg:sticky lg:top-20 card-surface rounded-3xl p-6 space-y-4"
            >
              <h2 className="font-display font-bold text-base text-[var(--brand-950)]">
                Tambah kategori baru
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                  Nama kategori *
                </label>
                <Input
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Contoh: Olahraga"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                  Deskripsi singkat *
                </label>
                <Input
                  required
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Aktif bergerak bersama warga"
                />
              </div>
              <Button type="submit" variant="primary" className="w-full">
                <Plus className="w-4 h-4" />
                <span>Simpan kategori</span>
              </Button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="card-surface rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: cat.tintHex, color: cat.accentHex }}
                    >
                      <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-[var(--brand-950)] truncate">
                        {cat.name}
                      </div>
                      <div className="text-xs text-[var(--ink-500)] truncate">{cat.description}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCategory(cat.id);
                      toast(`Kategori ${cat.name} dihapus`, "info");
                    }}
                    aria-label={`Hapus kategori ${cat.name}`}
                    className="p-2 rounded-lg text-[var(--ink-400)] hover:text-[var(--rose-600)] hover:bg-[var(--rose-50)] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB LAPORAN KONTEN */}
        {activeTab === "reports" && (
          <div className="space-y-4">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="card-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip
                      variant={
                        rep.status === "open"
                          ? "rose"
                          : rep.status === "resolved"
                            ? "emerald"
                            : "neutral"
                      }
                      size="sm"
                    >
                      {rep.status === "open"
                        ? "Terbuka"
                        : rep.status === "resolved"
                          ? "Selesai"
                          : "Ditutup"}
                    </Chip>
                    <span className="font-display font-bold text-sm text-[var(--brand-950)]">
                      {rep.targetName}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[var(--brand-700)]">{rep.reason}</div>
                  {rep.details && <p className="text-xs text-[var(--ink-700)]">{rep.details}</p>}
                  <div className="text-[11px] text-[var(--ink-400)]">
                    Pelapor: {rep.reporterName} ({rep.reporterContact}) ·{" "}
                    {formatDateId(rep.createdAt)}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      updateReportStatus(rep.id, "resolved");
                      toast("Laporan ditandai selesai", "success");
                    }}
                  >
                    Selesai
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      updateReportStatus(rep.id, "dismissed");
                      toast("Laporan ditutup", "info");
                    }}
                  >
                    Tutup
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB SISTEM & LOG REALTIME (Khusus Developer Web & Admin Platform) */}
        {activeTab === "system" && canInspectSystem && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-20 card-surface rounded-3xl p-6 space-y-4">
              <h2 className="font-display font-bold text-base text-[var(--brand-950)]">
                Status arsitektur &amp; sinkronisasi
              </h2>
              <dl className="space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-200)]">
                  <dt className="text-[var(--ink-500)]">BroadcastChannel Lintas Tab</dt>
                  <dd className="font-semibold text-[var(--emerald-600)]">Aktif (&lt;50ms)</dd>
                </div>
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-200)]">
                  <dt className="text-[var(--ink-500)]">Isolasi Sesi Per-Tab</dt>
                  <dd className="font-semibold text-[var(--emerald-600)]">
                    Aktif (sessionStorage)
                  </dd>
                </div>
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-200)]">
                  <dt className="text-[var(--ink-500)]">Supabase Postgres Realtime</dt>
                  <dd className="font-semibold text-[var(--brand-700)]">
                    {flags.supabaseLive ? "Terhubung" : "Siap (menunggu ENV)"}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--ink-500)]">Sinkronisasi terakhir</dt>
                  <dd className="font-medium text-[var(--ink-900)]">
                    {new Date(lastSyncedAt).toLocaleTimeString("id-ID")}
                  </dd>
                </div>
              </dl>

              <div className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] p-3.5 text-xs text-[var(--ink-700)] leading-relaxed">
                <strong>Cara uji realtime:</strong> Buka tab kedua di Beranda (<code>/</code>) atau{" "}
                <code>/event</code>, lalu buka <code>/dashboard</code> sebagai Admin Komunitas dan
                terbitkan event baru. Halaman depan akan memperbarui daftar event secara otomatis
                tanpa reload.
              </div>
            </div>

            <div className="lg:col-span-7 card-surface rounded-3xl p-6 space-y-3">
              <h2 className="font-display font-bold text-base text-[var(--brand-950)]">
                Log perubahan realtime terbaru
              </h2>
              {realtimeLogs.length === 0 ? (
                <p className="text-xs text-[var(--ink-500)]">
                  Belum ada aktivitas baru pada sesi ini. Setiap penambahan event, pengajuan
                  gabung, atau keputusan moderasi akan tercatat langsung di sini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {realtimeLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[var(--brand-950)]">{log.message}</div>
                        <div className="text-[var(--ink-500)] mt-0.5">Oleh: {log.actorRole}</div>
                      </div>
                      <span className="text-[11px] text-[var(--ink-400)] shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString("id-ID")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
