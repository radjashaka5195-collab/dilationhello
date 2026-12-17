"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MAX_UPLOAD_SIZE_BYTES } from "@/lib/images";
import type { AdminTab } from "@/types";

interface AdminRow {
  id: number;
  title?: string;
  location?: string;
  description?: string | null;
  image_url: string;
  additional_images?: string[];
}

interface ToastState {
  type: "success" | "error";
  message: string;
}

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>("projects");
  const [items, setItems] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminRow | null>(null);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [mainFile, setMainFile] = useState<File | null>(null);
  const [mainPreviewUrl, setMainPreviewUrl] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [existingGallery, setExistingGallery] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const mainFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!mainFile) {
      setMainPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(mainFile);
    setMainPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [mainFile]);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/${tab}`);
      if (res.ok) {
        const data = (await res.json()) as AdminRow[];
        setItems(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/auth/session");
      if (!res.ok) {
        router.push("/masuk-admin");
      }
    })();
  }, [router]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/${tab}`);
        if (active && res.ok) {
          const data = (await res.json()) as AdminRow[];
          setItems(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [tab]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/masuk-admin");
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/${tab}/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        showToast("error", "Gagal menghapus data: " + (err.error || "Unknown error"));
        return;
      }
      showToast("success", "Data berhasil dihapus.");
      setDeleteTarget(null);
      fetchItems();
    } catch {
      showToast("error", "Terjadi kesalahan jaringan saat menghapus data.");
    } finally {
      setDeleting(false);
    }
  };

  const openModal = (item: AdminRow | null = null) => {
    setEditingItem(item);
    if (item) {
      setTitle(item.title || "");
      setLocation(item.location || "");
      setDescription(item.description || "");
      setImageUrl(item.image_url || "");
      setExistingGallery(
        Array.isArray(item.additional_images) ? item.additional_images : []
      );
    } else {
      setTitle("");
      setLocation("");
      setDescription("");
      setImageUrl("");
      setExistingGallery([]);
    }
    setMainFile(null);
    setGalleryFiles([]);
    if (mainFileRef.current) mainFileRef.current.value = "";
    if (galleryFileRef.current) galleryFileRef.current.value = "";
    setModalOpen(true);
  };

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      throw new Error(err.error || "Upload gagal");
    }
    const data = (await res.json()) as { url: string };
    return data.url;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let finalImageUrl = imageUrl;
      const finalGallery = [...existingGallery];

      if (mainFile) {
        try {
          finalImageUrl = await uploadImage(mainFile);
        } catch (err) {
          showToast(
            "error",
            "Gagal mengunggah gambar utama: " +
              (err instanceof Error ? err.message : "Unknown error")
          );
          setSaving(false);
          return;
        }
      }

      if (tab !== "heroes" && galleryFiles.length > 0) {
        for (const file of galleryFiles) {
          try {
            const url = await uploadImage(file);
            finalGallery.push(url);
          } catch (err) {
            showToast(
              "error",
              "Gagal mengunggah gambar tambahan: " +
                (err instanceof Error ? err.message : "Unknown error")
            );
          }
        }
      }

      if (!finalImageUrl) {
        showToast("error", "Gambar utama harus diisi.");
        setSaving(false);
        return;
      }

      const payload: Record<string, unknown> = { image_url: finalImageUrl };
      if (tab === "projects" || tab === "properties") {
        payload.title = title;
        payload.description = description;
        payload.additional_images = finalGallery;
      }
      if (tab === "properties") {
        payload.location = location;
      }

      const endpoint = editingItem
        ? `/api/${tab}/${editingItem.id}`
        : `/api/${tab}`;
      const method = editingItem ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        showToast("error", "Gagal menyimpan: " + (err.error || "Unknown error"));
      } else {
        setModalOpen(false);
        showToast(
          "success",
          editingItem ? "Data berhasil diperbarui." : "Data baru berhasil ditambahkan."
        );
        fetchItems();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex">
      <aside className="w-64 border-r border-white/10 p-6 flex flex-col">
        <h1 className="text-xl font-extrabold uppercase tracking-widest mb-10">
          Dilation.
        </h1>
        <nav className="flex-1 space-y-4">
          <button
            onClick={() => setTab("projects")}
            className={`w-full text-left text-xs font-bold uppercase tracking-widest py-3 px-4 transition ${
              tab === "projects"
                ? "bg-white text-black"
                : "text-gray-500 hover:text-white border border-transparent hover:border-white/20"
            }`}
          >
            Data Projects
          </button>
          <button
            onClick={() => setTab("properties")}
            className={`w-full text-left text-xs font-bold uppercase tracking-widest py-3 px-4 transition ${
              tab === "properties"
                ? "bg-white text-black"
                : "text-gray-500 hover:text-white border border-transparent hover:border-white/20"
            }`}
          >
            Data Properties
          </button>
          <button
            onClick={() => setTab("heroes")}
            className={`w-full text-left text-xs font-bold uppercase tracking-widest py-3 px-4 transition ${
              tab === "heroes"
                ? "bg-white text-black"
                : "text-gray-500 hover:text-white border border-transparent hover:border-white/20"
            }`}
          >
            Banner Slider
          </button>
        </nav>
        <button
          onClick={handleLogout}
          className="text-xs font-bold text-red-500 uppercase tracking-widest text-left py-3 px-4 hover:bg-red-500 hover:text-white transition"
        >
          Logout
        </button>
      </aside>

      <main className="flex-1 p-10 bg-[#0a0a0a] overflow-y-auto max-h-screen">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-2xl font-bold uppercase tracking-widest">
            {tab === "projects"
              ? "Manage Projects"
              : tab === "properties"
                ? "Manage Properties"
                : "Manage Banner"}
          </h2>
          <button
            onClick={() => openModal()}
            className="bg-[#25D366] text-black font-bold text-xs uppercase tracking-widest px-6 py-3 hover:bg-white transition"
          >
            + Tambah Data
          </button>
        </div>

        <div className="border border-white/10 bg-black">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs text-gray-500 uppercase tracking-widest">
              <tr>
                <th className="p-4 font-bold w-32">Image</th>
                {tab !== "heroes" && <th className="p-4 font-bold">Title</th>}
                {tab === "properties" && (
                  <th className="p-4 font-bold">Location</th>
                )}
                <th className="p-4 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-4 text-center text-gray-500 text-xs uppercase tracking-widest"
                  >
                    Loading...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-4 text-center text-gray-500 text-xs uppercase tracking-widest"
                  >
                    Tidak ada data
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/5 hover:bg-white/5 transition"
                  >
                    <td className="p-4">
                      <div className="w-24 h-16 bg-gray-900 border border-white/10 relative overflow-hidden">
                        <img
                          src={item.image_url}
                          alt="Thumbnail"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    {tab !== "heroes" && (
                      <td className="p-4 font-bold uppercase">{item.title}</td>
                    )}
                    {tab === "properties" && (
                      <td className="p-4 text-gray-400">{item.location}</td>
                    )}
                    <td className="p-4 text-right space-x-4 text-xs font-bold uppercase tracking-widest">
                      <button
                        onClick={() => openModal(item)}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(item)}
                        className="text-red-500 hover:text-red-400"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-white/10 w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold uppercase tracking-widest">
                {editingItem ? "Edit Data" : "Tambah Data"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-500 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              {(tab === "projects" || tab === "properties") && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                      {tab === "properties" ? "Nama Properti" : "Title"}
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-black border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white transition"
                    />
                  </div>
                  {tab === "properties" && (
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                        Lokasi Properti
                      </label>
                      <input
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Contoh: Tlogomas, Malang"
                        className="w-full bg-black border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white transition placeholder-gray-700"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                      {tab === "properties"
                        ? "Penjelasan Properti"
                        : "Penjelasan Project"}
                    </label>
                    <textarea
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full bg-black border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white transition placeholder-gray-700"
                      placeholder="Masukkan detail di sini..."
                    />
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-white uppercase tracking-widest mb-2 border-b border-white/20 pb-2">
                    GAMBAR UTAMA (THUMBNAIL)
                  </label>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 mt-4">
                    Upload Gambar Utama
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    ref={mainFileRef}
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      if (file && file.size > MAX_UPLOAD_SIZE_BYTES) {
                        showToast(
                          "error",
                          "Ukuran gambar utama maksimal 4 MB."
                        );
                        e.target.value = "";
                        setMainFile(null);
                        return;
                      }
                      setMainFile(file);
                    }}
                    className="w-full bg-black border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white transition file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-0 file:text-xs file:font-bold file:uppercase file:bg-white file:text-black hover:file:bg-gray-200"
                  />
                  <p className="mt-2 text-[10px] uppercase tracking-widest text-gray-500">
                    Maks. 4 MB per gambar (disimpan ke TiDB Cloud).
                  </p>
                  {mainPreviewUrl && (
                    <div className="mt-4 aspect-video bg-gray-900 border border-white/10 overflow-hidden">
                      <img
                        src={mainPreviewUrl}
                        alt="Preview gambar utama"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {!mainFile && (
                    <div className="mt-4">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                        Atau Gunakan URL Gambar
                      </label>
                      <input
                        type="text"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="w-full bg-black border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white transition"
                        placeholder="https://..."
                      />
                    </div>
                  )}
                  {imageUrl && !mainFile && (
                    <div className="mt-4 aspect-video bg-gray-900 border border-white/10 overflow-hidden">
                      <img
                        src={imageUrl}
                        alt="Preview URL gambar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                {tab !== "heroes" && (
                  <div>
                    <label className="block text-xs font-bold text-white uppercase tracking-widest mb-2 border-b border-white/20 pb-2">
                      GAMBAR GALERI (MULTIPLE)
                    </label>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 mt-4">
                      Pilih Banyak Gambar
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      ref={galleryFileRef}
                      onChange={(e) => {
                        if (e.target.files) {
                          const selected = Array.from(e.target.files);
                          const oversized = selected.filter(
                            (f) => f.size > MAX_UPLOAD_SIZE_BYTES
                          );
                          const valid = selected.filter(
                            (f) => f.size <= MAX_UPLOAD_SIZE_BYTES
                          );
                          if (oversized.length > 0) {
                            showToast(
                              "error",
                              `${oversized.length} file dilewati karena melebihi 4 MB.`
                            );
                          }
                          setGalleryFiles(valid);
                        }
                      }}
                      className="w-full bg-black border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white transition file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-0 file:text-xs file:font-bold file:uppercase file:bg-white file:text-black hover:file:bg-gray-200"
                    />
                    {galleryFiles.length > 0 && (
                      <p className="mt-2 text-xs text-gray-500">
                        {galleryFiles.length} file dipilih untuk diunggah.
                      </p>
                    )}
                    {existingGallery.length > 0 && (
                      <div className="mt-4">
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                          Gambar Galeri Saat Ini ({existingGallery.length})
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {existingGallery.map((imgUrl, idx) => (
                            <div
                              key={idx}
                              className="relative group aspect-square bg-gray-900 border border-white/10"
                            >
                              <img
                                src={imgUrl}
                                className="w-full h-full object-cover"
                                alt={`Gallery ${idx}`}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...existingGallery];
                                  next.splice(idx, 1);
                                  setExistingGallery(next);
                                }}
                                className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#25D366] text-black font-bold uppercase tracking-widest py-4 hover:bg-white transition duration-300 disabled:opacity-50 mt-8"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/85 z-[60] flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-white/15 w-full max-w-sm p-6">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-3">
              Konfirmasi Hapus
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed mb-6">
              Yakin ingin menghapus{" "}
              <span className="text-white font-semibold">
                {deleteTarget.title || "banner ini"}
              </span>
              ? Tindakan ini tidak bisa dibatalkan.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest border border-white/20 text-gray-300 hover:text-white transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest bg-red-600 text-white hover:bg-red-500 transition disabled:opacity-50"
              >
                {deleting ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[70] px-5 py-3 border text-xs font-semibold tracking-wide shadow-2xl ${
            toast.type === "success"
              ? "bg-black border-[#25D366]/60 text-[#25D366]"
              : "bg-black border-red-500/60 text-red-400"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
