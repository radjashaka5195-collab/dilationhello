"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminTab } from "@/types";

interface AdminRow {
  id: number;
  title?: string;
  description?: string | null;
  image_url: string;
  additional_images?: string[];
}

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>("projects");
  const [items, setItems] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminRow | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mainFile, setMainFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [existingGallery, setExistingGallery] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const mainFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);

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

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus data ini?")) return;
    const res = await fetch(`/api/${tab}/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      alert("Gagal menghapus data: " + (err.error || "Unknown error"));
      return;
    }
    fetchItems();
  };

  const openModal = (item: AdminRow | null = null) => {
    setEditingItem(item);
    if (item) {
      setTitle(item.title || "");
      setDescription(item.description || "");
      setImageUrl(item.image_url || "");
      setExistingGallery(
        Array.isArray(item.additional_images) ? item.additional_images : []
      );
    } else {
      setTitle("");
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
          alert(
            "Gagal mengunggah gambar utama: " +
              (err instanceof Error ? err.message : "Unknown error")
          );
          setSaving(false);
          return;
        }
      }

      if (tab === "projects" && galleryFiles.length > 0) {
        for (const file of galleryFiles) {
          try {
            const url = await uploadImage(file);
            finalGallery.push(url);
          } catch (err) {
            alert(
              "Gagal mengunggah gambar tambahan: " +
                (err instanceof Error ? err.message : "Unknown error")
            );
          }
        }
      }

      if (!finalImageUrl) {
        alert("Gambar utama harus diisi!");
        setSaving(false);
        return;
      }

      const payload: Record<string, unknown> = { image_url: finalImageUrl };
      if (tab === "projects") {
        payload.title = title;
        payload.description = description;
        payload.additional_images = finalGallery;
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
        alert("Gagal menyimpan: " + (err.error || "Unknown error"));
      } else {
        setModalOpen(false);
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
            {tab === "projects" ? "Manage Projects" : "Manage Banner"}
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
                {tab === "projects" && <th className="p-4 font-bold">Title</th>}
                <th className="p-4 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={3}
                    className="p-4 text-center text-gray-500 text-xs uppercase tracking-widest"
                  >
                    Loading...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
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
                    {tab === "projects" && (
                      <td className="p-4 font-bold uppercase">{item.title}</td>
                    )}
                    <td className="p-4 text-right space-x-4 text-xs font-bold uppercase tracking-widest">
                      <button
                        onClick={() => openModal(item)}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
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
              {tab === "projects" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-black border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                      Penjelasan Project
                    </label>
                    <textarea
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full bg-black border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white transition placeholder-gray-700"
                      placeholder="Masukkan detail project di sini..."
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
                    onChange={(e) => setMainFile(e.target.files?.[0] || null)}
                    className="w-full bg-black border border-white/20 text-white px-4 py-3 text-sm focus:outline-none focus:border-white transition file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-0 file:text-xs file:font-bold file:uppercase file:bg-white file:text-black hover:file:bg-gray-200"
                  />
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
                    <div className="mt-2 text-xs text-gray-500 truncate">
                      Preview URL: {imageUrl}
                    </div>
                  )}
                </div>

                {tab === "projects" && (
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
                          setGalleryFiles(Array.from(e.target.files));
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
    </div>
  );
}
