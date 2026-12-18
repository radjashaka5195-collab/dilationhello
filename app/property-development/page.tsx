"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { buildResponsiveSrcSet } from "@/lib/images";
import type { PropertyItem } from "@/types";

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

export default function PropertyDevelopmentPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/properties");
        if (res.ok) {
          const data = (await res.json()) as PropertyItem[];
          setProperties(data);
        }
      } catch (err) {
        console.error("Failed to fetch properties:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const scrollTrack = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.75, 532);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <main className="min-h-screen bg-[#050505] text-gray-200 font-sans selection:bg-white selection:text-black">
      {/* Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-white/80 origin-left z-[70] pointer-events-none"
      />

      {/* Ambient Background Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-white/[0.02] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-white/[0.02] blur-[120px] rounded-full" />
      </div>

      {/* Navbar */}
      <nav className="fixed w-full z-50 bg-black/75 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <Link
            href="/"
            className="text-xl md:text-2xl font-extrabold tracking-widest uppercase z-50 relative bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400"
          >
            DILATION.
          </Link>

          <div className="hidden md:flex space-x-10 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
            <Link
              href="/#about"
              className="hover:text-white transition-colors duration-300 relative group"
            >
              About
              <span className="absolute -bottom-2 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full" />
            </Link>
            <Link
              href="/#project"
              className="hover:text-white transition-colors duration-300 relative group"
            >
              Project
              <span className="absolute -bottom-2 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full" />
            </Link>
            <Link
              href="/property-development"
              className="text-white transition-colors duration-300 relative group"
            >
              Property Development
              <span className="absolute -bottom-2 left-0 w-full h-px bg-white" />
            </Link>
            <Link
              href="/#contact"
              className="hover:text-white transition-colors duration-300 relative group"
            >
              Contact
              <span className="absolute -bottom-2 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden z-50 focus:outline-none text-white"
            aria-label="Toggle Menu"
          >
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d={
                  menuOpen
                    ? "M6 18L18 6M6 6l12 12"
                    : "M4 6h16M4 12h16m-7 6h7"
                }
              />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: easeOutExpo }}
              className="fixed inset-0 bg-black/95 backdrop-blur-xl z-40 flex flex-col items-center justify-center space-y-10"
            >
              {[
                { href: "/#about", label: "About" },
                { href: "/#project", label: "Project" },
                { href: "/property-development", label: "Property Development" },
                { href: "/#contact", label: "Contact" },
              ].map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.06,
                    ease: easeOutExpo,
                  }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.2em] hover:text-gray-400 transition-colors text-center block"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
              <p className="text-[10px] text-gray-600 absolute bottom-10 uppercase tracking-[0.3em]">
                © Dilation Design
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Developer Profile Section */}
      <section className="relative pt-36 md:pt-44 pb-24 md:pb-32 px-6">
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.p
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, ease: easeOutExpo }}
            className="text-[10px] md:text-xs font-bold uppercase tracking-[0.4em] text-white/70 mb-6 flex items-center gap-4"
          >
            <span className="w-8 h-px bg-white/50" />
            Dilation Property Development
          </motion.p>

          <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-start">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.08, ease: easeOutExpo }}
            >
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tighter leading-[1.05] text-white uppercase">
                Turning potential{" "}
                <span className="text-gray-600">into lasting value.</span>
              </h1>
            </motion.div>

            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.16, ease: easeOutExpo }}
              className="space-y-6 text-gray-400 font-light leading-relaxed text-sm md:text-base border-l border-white/10 pl-6 md:pl-10"
            >
              <p>
                Dilation Property Development is a division that focused on
                identifying, planning, and transforming property opportunities
                into valuable real estate assets.
              </p>
              <p>
                We approach property development through a comprehensive process
                that integrates market research, asset evaluation, investment
                feasibility, development planning, and project execution. By
                understanding the potential of each site and responding to
                market demands, we aim to create developments that deliver both
                functional value and sustainable economic returns.
              </p>
              <p>
                Our development approach encompasses two key pathways,
                independent property development through our own assets and
                collaborative development through strategic partnerships with
                landowners, investors, and other stakeholders.
              </p>
              <p className="text-white/90">
                At Dilation, we believe every property holds potential. Our role
                is to recognize that potential, develop it strategically, and
                turn it into lasting value.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Properties Section */}
      <section className="relative py-24 md:py-32 border-t border-white/10 overflow-hidden">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-white/[0.015] blur-[150px] rounded-full pointer-events-none" />

        <motion.div
          initial={{ y: 24, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: easeOutExpo }}
          className="max-w-7xl mx-auto px-6 mb-16 flex justify-between items-end relative z-10"
        >
          <div>
            <h2 className="flex items-center gap-4 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-4">
              <span className="w-6 h-px bg-gray-500" /> Catalog
            </h2>
            <h3 className="text-3xl md:text-5xl font-extrabold uppercase tracking-tighter text-white">
              Our Properties
            </h3>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest mr-2">
              Explore
            </span>
            <button
              type="button"
              onClick={() => scrollTrack("prev")}
              aria-label="Geser properti ke kiri"
              className="w-10 h-10 border border-white/15 flex items-center justify-center text-gray-300 hover:bg-white hover:text-black transition-colors"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollTrack("next")}
              aria-label="Geser properti ke kanan"
              className="w-10 h-10 border border-white/15 flex items-center justify-center text-gray-300 hover:bg-white hover:text-black transition-colors"
            >
              →
            </button>
          </div>
        </motion.div>

        <div
          ref={trackRef}
          className="flex overflow-x-auto gap-8 px-6 pb-12 snap-x snap-mandatory no-scrollbar w-full relative z-10"
        >
          {loading ? (
            [0, 1, 2].map((skeletonIdx) => (
              <div
                key={skeletonIdx}
                className="flex-shrink-0 w-[85vw] md:w-[500px] snap-center"
              >
                <div className="aspect-[4/5] bg-zinc-900 border border-white/10 animate-pulse relative">
                  <div className="absolute bottom-8 left-8 right-8 space-y-3">
                    <div className="h-3 w-28 bg-white/10" />
                    <div className="h-7 w-2/3 bg-white/10" />
                  </div>
                </div>
              </div>
            ))
          ) : properties.length > 0 ? (
            properties.map((property, index) => (
              <motion.div
                key={property.id}
                initial={{ y: 32, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.7,
                  delay: Math.min(index * 0.08, 0.32),
                  ease: easeOutExpo,
                }}
                className="flex-shrink-0 w-[85vw] md:w-[500px] snap-center"
              >
                <Link
                  href={`/property?id=${property.id}`}
                  className="relative group block outline-none"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-zinc-900 border border-white/10 relative transition-all duration-700 group-hover:border-white/30 group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                    <img
                      src={property.image_url}
                      srcSet={buildResponsiveSrcSet(property.image_url, [
                        480, 800, 1200,
                      ])}
                      sizes="(max-width: 768px) 85vw, 500px"
                      loading="lazy"
                      decoding="async"
                      alt={property.title}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/40 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-700" />
                    <div className="absolute bottom-0 left-0 w-full p-8 md:p-10 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-700">
                      <p className="inline-flex items-center gap-2 text-[10px] md:text-xs text-gray-300 uppercase tracking-[0.25em] mb-3">
                        <svg
                          className="w-3.5 h-3.5 text-white shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        {property.location}
                      </p>
                      <h3 className="text-2xl md:text-3xl font-extrabold text-white uppercase tracking-tighter leading-none">
                        {property.title}
                      </h3>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))
          ) : (
            <div className="w-full px-6 text-gray-500 text-sm uppercase tracking-widest font-bold">
              Belum ada properti.
            </div>
          )}
          <div className="w-6 flex-shrink-0" />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10 bg-[#020202]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-[10px] text-gray-500 uppercase tracking-[0.28em]">
            © 2026 Dilation Design &amp; Build · Malang
          </p>
          <Link
            href="/"
            className="text-[10px] text-gray-400 uppercase tracking-[0.25em] hover:text-white transition-colors"
          >
            ← Back to Home
          </Link>
        </div>
      </footer>
    </main>
  );
}
