"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { buildResponsiveSrcSet } from "@/lib/images";
import type { ProjectItem } from "@/types";

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

function ProjectDetailSkeleton() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white animate-pulse">
      <div className="w-full p-6 flex justify-between items-center">
        <div className="h-6 w-28 bg-white/10" />
        <div className="h-4 w-32 bg-white/10" />
      </div>
      <div className="w-full h-[60vh] md:h-[80vh] bg-zinc-900" />
      <div className="max-w-4xl mx-auto px-6 py-16 md:py-24 -mt-20 md:-mt-32 relative z-10">
        <div className="h-12 md:h-16 w-3/4 bg-white/10 mb-8" />
        <div className="bg-black/50 border border-white/5 p-8 space-y-3">
          <div className="h-4 w-full bg-white/10" />
          <div className="h-4 w-5/6 bg-white/10" />
          <div className="h-4 w-2/3 bg-white/10" />
        </div>
      </div>
    </main>
  );
}

function ProjectDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [nextProject, setNextProject] = useState<ProjectItem | null>(null);
  const [loading, setLoading] = useState(() => Boolean(id));
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;

    let active = true;
    setLoading(true);
    setLightboxIndex(null);

    (async () => {
      try {
        const [projectRes, allRes] = await Promise.all([
          fetch(`/api/projects/${id}`),
          fetch("/api/projects"),
        ]);

        if (active && projectRes.ok) {
          const data = (await projectRes.json()) as ProjectItem;
          setProject(data);
        } else if (active) {
          setProject(null);
        }

        if (active && allRes.ok) {
          const allProjects = (await allRes.json()) as ProjectItem[];
          if (allProjects.length > 1) {
            const currentIdx = allProjects.findIndex(
              (p) => String(p.id) === String(id)
            );
            const nextIdx =
              currentIdx === -1 ? 0 : (currentIdx + 1) % allProjects.length;
            setNextProject(
              allProjects[nextIdx]?.id !== Number(id)
                ? allProjects[nextIdx]
                : null
            );
          } else {
            setNextProject(null);
          }
        }
      } catch (err) {
        console.error("Failed to fetch project:", err);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id]);

  const gallery = Array.isArray(project?.additional_images)
    ? project.additional_images
    : [];

  // Keyboard navigation & scroll lock untuk lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight" && gallery.length > 0) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % gallery.length
        );
      } else if (e.key === "ArrowLeft" && gallery.length > 0) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + gallery.length) % gallery.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, gallery.length]);

  if (loading) {
    return <ProjectDetailSkeleton />;
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center space-y-6 px-6">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Project tidak ditemukan.
        </p>
        <Link
          href="/"
          className="px-6 py-3 border border-white/20 text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition duration-300"
        >
          Kembali ke Home
        </Link>
      </div>
    );
  }

  const waConsultationUrl = `https://wa.me/6285742337452?text=${encodeURIComponent(
    `Halo Admin Dilation, saya tertarik mendiskusikan proyek serupa dengan "${project.title}".`
  )}`;

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <motion.nav
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: easeOutExpo }}
        className="w-full p-6 flex justify-between items-center mix-blend-difference z-50 relative"
      >
        <Link
          href="/"
          className="text-xl md:text-2xl font-extrabold tracking-tighter uppercase"
        >
          DILATION.
        </Link>
        <Link
          href="/#project"
          className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-white transition"
        >
          ← Back to Projects
        </Link>
      </motion.nav>

      <div className="w-full h-[60vh] md:h-[80vh] relative overflow-hidden bg-zinc-900">
        <motion.img
          initial={{ scale: 1.06, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: easeOutExpo }}
          src={project.image_url}
          srcSet={buildResponsiveSrcSet(project.image_url, [640, 1080, 1600])}
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          alt={project.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/20 to-transparent" />
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16 md:py-24 relative z-10 -mt-20 md:-mt-32">
        <motion.h1
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.75, ease: easeOutExpo }}
          className="text-4xl md:text-7xl font-extrabold uppercase tracking-tighter mb-8 md:mb-12 drop-shadow-lg leading-none"
        >
          {project.title}
        </motion.h1>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.1, ease: easeOutExpo }}
          className="prose prose-invert prose-lg max-w-none prose-p:text-gray-400 prose-p:leading-relaxed prose-p:text-sm md:prose-p:text-base whitespace-pre-wrap bg-black/50 backdrop-blur-sm p-8 border border-white/5"
        >
          {project.description ||
            "Belum ada penjelasan detail untuk project ini."}
        </motion.div>

        {gallery.length > 0 && (
          <div className="mt-16 md:mt-24">
            <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
                Gallery
              </h2>
              <span className="text-[10px] uppercase tracking-widest text-gray-600">
                Klik foto untuk memperbesar
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {gallery.map((imgUrl, idx) => (
                <motion.button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  initial={{ y: 24, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.65,
                    delay: (idx % 2) * 0.08,
                    ease: easeOutExpo,
                  }}
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-square overflow-hidden bg-zinc-900 border border-white/5 focus:outline-none focus:border-white/40 text-left cursor-zoom-in"
                >
                  <img
                    src={imgUrl}
                    srcSet={buildResponsiveSrcSet(imgUrl, [480, 800, 1200])}
                    sizes="(max-width: 640px) 100vw, 450px"
                    loading="lazy"
                    decoding="async"
                    alt={`${project.title} gallery ${idx + 1}`}
                    className="w-full h-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300 flex items-end justify-end p-4">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-[10px] uppercase tracking-widest bg-black/70 px-3 py-1.5 border border-white/20">
                      Lihat
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* CTA Diskusi Proyek Serupa */}
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: easeOutExpo }}
          className="mt-20 p-8 md:p-10 border border-white/10 bg-gradient-to-r from-white/[0.04] to-transparent flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6"
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-2">
              Tertarik dengan konsep ini?
            </p>
            <h3 className="text-xl md:text-2xl font-extrabold uppercase tracking-tight">
              Diskusikan Proyek Anda
            </h3>
          </div>
          <a
            href={waConsultationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 bg-white text-black px-7 py-4 text-[10px] md:text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-gray-200 transition shrink-0"
          >
            Konsultasi via WA
            <span aria-hidden="true">→</span>
          </a>
        </motion.div>

        {/* Next Project */}
        {nextProject && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: easeOutExpo }}
            className="mt-16 pt-12 border-t border-white/10"
          >
            <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
              Next Project
            </p>
            <Link
              href={`/project?id=${nextProject.id}`}
              className="group flex items-center justify-between gap-6 border border-white/10 p-5 md:p-6 bg-black/40 hover:border-white/30 transition-colors"
            >
              <div className="min-w-0">
                <h4 className="text-lg md:text-2xl font-extrabold uppercase tracking-tighter truncate group-hover:text-gray-300 transition-colors">
                  {nextProject.title}
                </h4>
                <span className="text-[10px] uppercase tracking-widest text-gray-500 mt-1 inline-block">
                  Lihat detail →
                </span>
              </div>
              <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 overflow-hidden bg-zinc-900 border border-white/10">
                <img
                  src={nextProject.image_url}
                  srcSet={buildResponsiveSrcSet(nextProject.image_url, [
                    240, 480,
                  ])}
                  sizes="96px"
                  loading="lazy"
                  decoding="async"
                  alt={nextProject.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
              </div>
            </Link>
          </motion.div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && gallery[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[80] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-6 right-6 text-gray-400 hover:text-white text-3xl leading-none w-10 h-10 flex items-center justify-center border border-white/15 bg-black/60 transition-colors"
              aria-label="Tutup preview"
            >
              ×
            </button>

            <div className="absolute top-6 left-6 text-[10px] uppercase tracking-[0.3em] text-gray-400">
              {lightboxIndex + 1} / {gallery.length}
            </div>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex - 1 + gallery.length) % gallery.length
                    );
                  }}
                  className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center border border-white/20 bg-black/60 text-white hover:bg-white hover:text-black transition-colors"
                  aria-label="Foto sebelumnya"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % gallery.length);
                  }}
                  className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center border border-white/20 bg-black/60 text-white hover:bg-white hover:text-black transition-colors"
                  aria-label="Foto berikutnya"
                >
                  →
                </button>
              </>
            )}

            <motion.img
              key={gallery[lightboxIndex]}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3, ease: easeOutExpo }}
              src={gallery[lightboxIndex]}
              alt={`${project.title} preview ${lightboxIndex + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[90vw] object-contain border border-white/10 shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="py-12 border-t border-white/5 bg-black text-center mt-20">
        <p className="text-[10px] text-gray-600 uppercase tracking-widest">
          © 2026 Dilation Design
        </p>
      </footer>
    </main>
  );
}

export default function ProjectPage() {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectDetailContent />
    </Suspense>
  );
}
