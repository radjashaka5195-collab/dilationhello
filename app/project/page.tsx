"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

interface ProjectDetail {
  id: number;
  title: string;
  description?: string | null;
  image_url: string;
  additional_images?: string[];
}

function ProjectDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(() => Boolean(id));

  useEffect(() => {
    if (!id) return;

    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/projects/${id}`);
        if (active && res.ok) {
          const data = (await res.json()) as ProjectDetail;
          setProject(data);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Loading...
        </p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center space-y-6">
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

  const gallery = Array.isArray(project.additional_images)
    ? project.additional_images
    : [];

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <nav className="w-full p-6 flex justify-between items-center mix-blend-difference z-50 relative">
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
      </nav>

      <div className="w-full h-[60vh] md:h-[80vh] relative">
        <img
          src={project.image_url}
          alt={project.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/20 to-transparent" />
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16 md:py-24 relative z-10 -mt-20 md:-mt-32">
        <h1 className="text-4xl md:text-7xl font-extrabold uppercase tracking-tighter mb-8 md:mb-12 drop-shadow-lg leading-none">
          {project.title}
        </h1>
        <div className="prose prose-invert prose-lg max-w-none prose-p:text-gray-400 prose-p:leading-relaxed prose-p:text-sm md:prose-p:text-base whitespace-pre-wrap bg-black/50 backdrop-blur-sm p-8 border border-white/5">
          {project.description || "Belum ada penjelasan detail untuk project ini."}
        </div>

        {gallery.length > 0 && (
          <div className="mt-16 md:mt-24">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500 mb-8 border-b border-white/10 pb-4">
              Gallery
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {gallery.map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="relative aspect-square overflow-hidden bg-black border border-white/5"
                >
                  <img
                    src={imgUrl}
                    alt={`Gallery ${idx}`}
                    className="w-full h-full object-cover transition duration-700 hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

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
    <Suspense
      fallback={
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <p className="text-xs uppercase tracking-widest text-gray-500">
            Loading...
          </p>
        </div>
      }
    >
      <ProjectDetailContent />
    </Suspense>
  );
}
