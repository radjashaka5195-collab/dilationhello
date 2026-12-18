"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import { buildResponsiveSrcSet } from "@/lib/images";
import type { HeroItem, ProjectItem } from "@/types";

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

export default function HomePage() {
  const [showSplash, setShowSplash] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroes, setHeroes] = useState<HeroItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [form, setForm] = useState({
    name: "",
    service: "General Question",
    location: "",
    message: "",
  });
  const projectsTrackRef = useRef<HTMLDivElement>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 40);
  });

  useEffect(() => {
    let timer: number | undefined;
    try {
      const seen = sessionStorage.getItem("dilation_splash_seen");
      if (!seen) {
        setShowSplash(true);
        sessionStorage.setItem("dilation_splash_seen", "1");
        timer = window.setTimeout(() => {
          setShowSplash(false);
        }, 1300);
      }
    } catch {
      setShowSplash(false);
    }

    (async () => {
      try {
        const [heroesRes, projectsRes] = await Promise.all([
          fetch("/api/heroes"),
          fetch("/api/projects"),
        ]);
        if (heroesRes.ok) {
          const heroesData = (await heroesRes.json()) as HeroItem[];
          setHeroes(heroesData);
        }
        if (projectsRes.ok) {
          const projectsData = (await projectsRes.json()) as ProjectItem[];
          setProjects(projectsData);
        }
      } catch (err) {
        console.error("Failed to fetch initial data:", err);
      } finally {
        setLoadingProjects(false);
      }
    })();

    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  // Scroll lock & Escape key handler untuk modal & mobile menu
  useEffect(() => {
    if (!waModalOpen && !menuOpen && !showSplash) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setWaModalOpen(false);
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [waModalOpen, menuOpen, showSplash]);

  const scrollProjects = (direction: "prev" | "next") => {
    const el = projectsTrackRef.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.75, 532);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  const handleWaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = `Halo Admin Dilation, perkenalkan saya *${form.name}*.

Saya tertarik dengan layanan: *${form.service}*
Lokasi Proyek: *${form.location}*

Detail Pesan/Keluhan:
${form.message}`;

    window.open(
      `https://wa.me/6285742337452?text=${encodeURIComponent(message)}`,
      "_blank"
    );
    setWaModalOpen(false);
  };

  return (
    <main className="bg-[#050505] text-gray-200 font-sans selection:bg-white selection:text-black">
      {/* Minimalist Splash Screen */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.65, ease: easeOutExpo } }}
            className="fixed inset-0 z-[100] bg-[#050505] flex flex-col items-center justify-center px-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.6, ease: easeOutExpo }}
              className="flex flex-col items-center"
            >
              <span className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-[0.22em] uppercase bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-500">
                DILATION
              </span>
              <span className="mt-3 text-[10px] font-bold uppercase tracking-[0.45em] text-gray-500">
                Design &amp; Build
              </span>
              <div className="mt-8 w-36 h-px bg-white/15 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.15, ease: easeOutExpo }}
                  className="h-full w-full bg-white origin-left"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
      <motion.nav
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: easeOutExpo }}
        className={`fixed w-full z-50 transition-all duration-300 ${
          scrolled
            ? "bg-black/75 backdrop-blur-md border-b border-white/10"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <a
            href="#"
            className="text-xl md:text-2xl font-extrabold tracking-widest uppercase z-50 relative bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400"
          >
            DILATION.
          </a>

          <div className="hidden md:flex space-x-10 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
            <a
              href="#about"
              className="hover:text-white transition-colors duration-300 relative group"
            >
              About
              <span className="absolute -bottom-2 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full" />
            </a>
            <a
              href="#project"
              className="hover:text-white transition-colors duration-300 relative group"
            >
              Project
              <span className="absolute -bottom-2 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full" />
            </a>
            <Link
              href="/property-development"
              className="hover:text-white transition-colors duration-300 relative group"
            >
              Property Development
              <span className="absolute -bottom-2 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full" />
            </Link>
            <a
              href="#contact"
              className="hover:text-white transition-colors duration-300 relative group"
            >
              Contact
              <span className="absolute -bottom-2 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full" />
            </a>
          </div>

          <button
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
                { href: "#about", label: "About", isRoute: false },
                { href: "#project", label: "Project", isRoute: false },
                {
                  href: "/property-development",
                  label: "Property Development",
                  isRoute: true,
                },
                { href: "#contact", label: "Contact", isRoute: false },
              ].map((item, idx) =>
                item.isRoute ? (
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
                ) : (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 10, opacity: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.06,
                      ease: easeOutExpo,
                    }}
                    className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.2em] hover:text-gray-400 transition-colors"
                  >
                    {item.label}
                  </motion.a>
                )
              )}
              <p className="text-[10px] text-gray-600 absolute bottom-10 uppercase tracking-[0.3em]">
                © Dilation Design
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Hero Section */}
      <header className="relative w-full h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Swiper
            modules={[Autoplay, EffectFade]}
            effect="fade"
            speed={1500}
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            loop={true}
            className="h-full w-full"
          >
            {heroes.length > 0 ? (
              heroes.map((hero, index) => (
                <SwiperSlide key={hero.id} className="relative bg-zinc-900">
                  <img
                    src={hero.image_url}
                    srcSet={buildResponsiveSrcSet(hero.image_url, [640, 1080, 1600])}
                    sizes="100vw"
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    decoding="async"
                    className="w-full h-full object-cover scale-105 animate-[kenburns_20s_ease-out_infinite]"
                    alt="Hero Image"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/50 to-black/30" />
                </SwiperSlide>
              ))
            ) : (
              <SwiperSlide className="relative bg-zinc-900">
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/50 to-black/30" />
              </SwiperSlide>
            )}
          </Swiper>
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 mt-20 pointer-events-none">
          <div className="pointer-events-auto">
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, ease: easeOutExpo }}
              className="text-[10px] md:text-xs font-bold uppercase tracking-[0.4em] text-white/70 mb-6 flex items-center gap-4"
            >
              <span className="w-8 h-px bg-white/50" />
              Dilation Design &amp; Build
            </motion.p>
            <motion.h1
              initial={{ y: 32, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.12, ease: easeOutExpo }}
              className="text-4xl sm:text-6xl md:text-8xl font-extrabold tracking-tighter mb-8 leading-[1.1] uppercase"
            >
              <span className="text-gray-400">WE </span>
              <span className="bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-gray-400">
                DESIGN
              </span>{" "}
              <br />
              <span className="text-gray-400">THAT </span>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-white drop-shadow-[0_0_30px_rgba(255,255,255,0.4)]">
                ENHANCE
              </span>{" "}
              <br />
              <span className="text-gray-400">HUMAN </span>
              <span className="relative inline-block">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-white drop-shadow-[0_0_30px_rgba(255,255,255,0.4)]">
                  XPERIENCE
                </span>
                <span className="absolute -bottom-1 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />
              </span>
            </motion.h1>
            <motion.p
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.24, ease: easeOutExpo }}
              className="text-gray-400 max-w-lg text-sm md:text-lg leading-relaxed mb-12 font-light"
            >
              Based in Indonesia. Mengintegrasikan kreativitas, teknologi, dan
              profesionalisme untuk menciptakan ruang yang bernilai tinggi.
            </motion.p>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.36, ease: easeOutExpo }}
            >
              <a
                href="#project"
                className="group inline-flex items-center gap-4 border border-white/20 bg-white/5 backdrop-blur-sm px-8 py-4 text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all duration-500"
              >
                View Projects
                <span className="group-hover:translate-x-1 transition-transform duration-300">
                  →
                </span>
              </a>
            </motion.div>
          </div>
        </div>
      </header>

      {/* About Section */}
      <section
        id="about"
        className="relative py-24 md:py-40 px-6 overflow-hidden"
      >
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[600px] h-[600px] bg-white/[0.015] blur-[150px] rounded-full pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Profile */}
          <div className="grid md:grid-cols-2 gap-16 md:gap-24 items-start mb-40">
            <motion.div
              initial={{ x: -30, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: easeOutExpo }}
            >
              <h2 className="flex items-center gap-4 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-6">
                <span className="w-6 h-px bg-gray-500" /> Profile
              </h2>
              <h3 className="text-4xl md:text-6xl font-extrabold tracking-tighter leading-[1.1] text-white">
                Lebih dari <br />
                <span className="text-gray-600">sekadar tempat.</span>
              </h3>
            </motion.div>
            <motion.div
              initial={{ x: 30, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: 0.1, ease: easeOutExpo }}
              className="space-y-8 text-gray-400 font-light leading-relaxed text-sm md:text-base border-l border-white/10 pl-6 md:pl-10"
            >
              <p>
                Dilation dimulai dengan sebuah impian untuk menciptakan
                ruang-ruang yang tidak hanya fungsional, tetapi juga
                menginspirasi. Ketika kami melihat banyaknya proyek desain yang
                tidak memenuhi ekspektasi klien dalam hal kualitas dan
                efisiensi, kami merasa perlu ada perubahan.
              </p>
              <p>
                Dengan keahlian dalam desain dan semangat untuk inovasi, kami
                membangun Dilation dengan satu visi: memberikan solusi desain
                dan konstruksi yang terintegrasi, efisien, dan inovatif. Kami
                bekerja hand-in-hand dengan klien untuk memastikan setiap visi
                terwujud optimal.
              </p>
            </motion.div>
          </div>

          {/* Scope of Work */}
          <div className="mb-40">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: easeOutExpo }}
              className="flex flex-col items-center text-center mb-16"
            >
              <h2 className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-4">
                Scope of Work
              </h2>
              <div className="w-10 h-px bg-white/20" />
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div
                initial={{ y: 28, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, ease: easeOutExpo }}
                whileHover={{ y: -6 }}
                className="group p-10 border border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent hover:border-white/20 hover:bg-white/[0.05] transition-colors duration-500"
              >
                <h4 className="text-gray-500 text-xs font-bold mb-4 uppercase tracking-widest">
                  01
                </h4>
                <h3 className="text-xl font-bold mb-4 uppercase tracking-widest text-white group-hover:text-gray-300 transition-colors">
                  Architecture &amp; Interior
                </h3>
                <p className="text-gray-500 font-light text-sm leading-relaxed">
                  Menyajikan desain yang tidak hanya fungsional tetapi juga
                  estetis, memberikan solusi unik dan menarik untuk hunian maupun
                  komersial.
                </p>
              </motion.div>
              <motion.div
                initial={{ y: 28, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.1, ease: easeOutExpo }}
                whileHover={{ y: -6 }}
                className="group p-10 border border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent hover:border-white/20 hover:bg-white/[0.05] transition-colors duration-500"
              >
                <h4 className="text-gray-500 text-xs font-bold mb-4 uppercase tracking-widest">
                  02
                </h4>
                <h3 className="text-xl font-bold mb-4 uppercase tracking-widest text-white group-hover:text-gray-300 transition-colors">
                  Construction &amp; Build
                </h3>
                <p className="text-gray-500 font-light text-sm leading-relaxed">
                  Eksekusi pembangunan yang efisien dengan teknologi modern,
                  memastikan proyek selesai tepat waktu dan sesuai anggaran.
                </p>
              </motion.div>
              <motion.div
                initial={{ y: 28, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.2, ease: easeOutExpo }}
                whileHover={{ y: -6 }}
                className="group p-10 border border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent hover:border-white/20 hover:bg-white/[0.05] transition-colors duration-500"
              >
                <h4 className="text-gray-500 text-xs font-bold mb-4 uppercase tracking-widest">
                  03
                </h4>
                <h3 className="text-xl font-bold mb-4 uppercase tracking-widest text-white group-hover:text-gray-300 transition-colors">
                  Project Consulting
                </h3>
                <p className="text-gray-500 font-light text-sm leading-relaxed">
                  Pendampingan dan pengawasan proyek secara transparan. Klien
                  selalu tahu progres yang terjadi dengan komunikasi yang
                  terbuka.
                </p>
              </motion.div>
            </div>
          </div>

          {/* Work Phase */}
          <div>
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: easeOutExpo }}
              className="mb-20 flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-10"
            >
              <div>
                <h2 className="flex items-center gap-4 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-4">
                  <span className="w-6 h-px bg-gray-500" /> Work Phase
                </h2>
                <h3 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-white">
                  How We Create.
                </h3>
              </div>
              <p className="text-gray-500 font-light text-sm max-w-sm mt-6 md:mt-0 md:text-right leading-relaxed uppercase tracking-widest">
                Seamless integration from concept to construction.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-16 gap-x-12 relative">
              <div className="hidden md:block absolute top-[4.5rem] left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent z-0" />

              <motion.div
                initial={{ y: 28, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, ease: easeOutExpo }}
                className="relative z-10 group"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 250, damping: 20 }}
                  className="w-24 h-24 md:w-36 md:h-36 bg-[#050505] border border-white/10 rounded-full flex items-center justify-center mb-8 mx-auto group-hover:border-white/40 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] transition-all duration-700"
                >
                  <span className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white/30 to-transparent group-hover:from-white group-hover:to-gray-500 transition-all duration-500">
                    01
                  </span>
                </motion.div>
                <div className="text-center">
                  <h4 className="text-xl font-bold mb-4 uppercase tracking-widest text-white">
                    Vision &amp; Concept
                  </h4>
                  <p className="text-gray-500 font-light text-sm leading-relaxed">
                    Konsultasi mendalam untuk mendengarkan visi Anda, memadukannya
                    dengan inovasi untuk tata ruang fungsional.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 28, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.1, ease: easeOutExpo }}
                className="relative z-10 group"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 250, damping: 20 }}
                  className="w-24 h-24 md:w-36 md:h-36 bg-[#050505] border border-white/10 rounded-full flex items-center justify-center mb-8 mx-auto group-hover:border-white/40 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] transition-all duration-700"
                >
                  <span className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white/30 to-transparent group-hover:from-white group-hover:to-gray-500 transition-all duration-500">
                    02
                  </span>
                </motion.div>
                <div className="text-center">
                  <h4 className="text-xl font-bold mb-4 uppercase tracking-widest text-white">
                    Detailed Design
                  </h4>
                  <p className="text-gray-500 font-light text-sm leading-relaxed">
                    Pengembangan desain teknis (DED), 3D visual, dan spek material
                    presisi menggunakan alat desain terbaru.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 28, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.2, ease: easeOutExpo }}
                className="relative z-10 group"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 250, damping: 20 }}
                  className="w-24 h-24 md:w-36 md:h-36 bg-[#050505] border border-white/10 rounded-full flex items-center justify-center mb-8 mx-auto group-hover:border-white/40 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] transition-all duration-700"
                >
                  <span className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white/30 to-transparent group-hover:from-white group-hover:to-gray-500 transition-all duration-500">
                    03
                  </span>
                </motion.div>
                <div className="text-center">
                  <h4 className="text-xl font-bold mb-4 uppercase tracking-widest text-white">
                    Construction
                  </h4>
                  <p className="text-gray-500 font-light text-sm leading-relaxed">
                    Eksekusi pembangunan dengan standar tinggi, memastikan proyek
                    selesai tepat waktu sesuai anggaran.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio / Selected Works Section */}
      <section
        id="project"
        className="relative py-32 border-t border-white/10 overflow-hidden"
      >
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
              <span className="w-6 h-px bg-gray-500" /> Portfolio
            </h2>
            <h3 className="text-3xl md:text-5xl font-extrabold uppercase tracking-tighter text-white">
              Selected Works
            </h3>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest mr-2">
              Explore
            </span>
            <button
              type="button"
              onClick={() => scrollProjects("prev")}
              aria-label="Geser proyek ke kiri"
              className="w-10 h-10 border border-white/15 flex items-center justify-center text-gray-300 hover:bg-white hover:text-black transition-colors"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollProjects("next")}
              aria-label="Geser proyek ke kanan"
              className="w-10 h-10 border border-white/15 flex items-center justify-center text-gray-300 hover:bg-white hover:text-black transition-colors"
            >
              →
            </button>
          </div>
        </motion.div>

        <div
          ref={projectsTrackRef}
          className="flex overflow-x-auto gap-8 px-6 pb-12 snap-x snap-mandatory no-scrollbar w-full relative z-10"
        >
          {loadingProjects ? (
            [0, 1, 2].map((skeletonIdx) => (
              <div
                key={skeletonIdx}
                className="flex-shrink-0 w-[85vw] md:w-[500px] snap-center"
              >
                <div className="aspect-[4/5] bg-zinc-900 border border-white/10 animate-pulse relative">
                  <div className="absolute bottom-8 left-8 right-8 space-y-3">
                    <div className="h-3 w-20 bg-white/10" />
                    <div className="h-7 w-2/3 bg-white/10" />
                  </div>
                </div>
              </div>
            ))
          ) : projects.length > 0 ? (
            projects.map((project, index) => (
              <motion.div
                key={project.id}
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
                  href={`/project?id=${project.id}`}
                  className="relative group block outline-none"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-zinc-900 border border-white/10 relative transition-all duration-700 group-hover:border-white/30 group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                    <img
                      src={project.image_url}
                      srcSet={buildResponsiveSrcSet(project.image_url, [480, 800, 1200])}
                      sizes="(max-width: 768px) 85vw, 500px"
                      loading="lazy"
                      decoding="async"
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/40 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-700" />
                    <div className="absolute bottom-0 left-0 w-full p-8 md:p-10 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                      <p className="text-[10px] text-gray-400 uppercase tracking-[0.3em] mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100">
                        View Project
                      </p>
                      <h3 className="text-2xl md:text-3xl font-extrabold text-white uppercase tracking-tighter leading-none">
                        {project.title}
                      </h3>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))
          ) : (
            <div className="w-full px-6 text-gray-500 text-sm uppercase tracking-widest font-bold">
              Belum ada project.
            </div>
          )}
          <div className="w-6 flex-shrink-0" />
        </div>
      </section>

      {/* Footer / Contact */}
      <footer
        id="contact"
        className="relative pt-24 md:pt-32 pb-10 border-t border-white/10 bg-[#020202] overflow-hidden"
      >
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-white/[0.025] blur-[160px] rounded-t-[100%] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          {/* Top CTA Band */}
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: easeOutExpo }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-16 md:pb-20 border-b border-white/10"
          >
            <div className="max-w-2xl">
              <p className="flex items-center gap-4 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-5">
                <span className="w-6 h-px bg-gray-500" /> Start a Conversation
              </p>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tighter leading-[1.05] text-white">
                Let&apos;s build something{" "}
                <span className="text-gray-500">timeless.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setWaModalOpen(true)}
              className="group inline-flex items-center justify-center gap-3 bg-white text-black px-8 py-4 text-[10px] md:text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-gray-200 transition-colors shrink-0 self-start md:self-auto"
            >
              Start a Project
              <span className="group-hover:translate-x-1 transition-transform duration-300">
                →
              </span>
            </button>
          </motion.div>

          {/* Dilation Property Development Band */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: easeOutExpo }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-8 py-12 border-b border-white/10"
          >
            <div className="max-w-2xl space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500">
                Dilation Property Development
              </p>
              <h3 className="text-lg md:text-2xl font-extrabold uppercase tracking-tight text-white">
                Let&apos;s Develop Opportunities Together.
              </h3>
              <p className="text-gray-300 font-light text-sm leading-relaxed">
                Have a property, land, or investment opportunity in mind?
              </p>
              <p className="text-gray-400 font-light text-sm leading-relaxed">
                We welcome collaborations with landowners, investors, and
                strategic partners to explore development opportunities and
                create shared value.
              </p>
              <p className="text-white/90 font-medium text-sm">
                Let&apos;s build something valuable together.
              </p>
            </div>
            <Link
              href="/property-development"
              className="group inline-flex items-center justify-center gap-3 border border-white/25 bg-white/5 px-7 py-4 text-[10px] md:text-xs font-extrabold uppercase tracking-[0.2em] text-white hover:bg-white hover:text-black transition-colors shrink-0 self-start md:self-auto"
            >
              View Catalog
              <span className="group-hover:translate-x-1 transition-transform duration-300">
                →
              </span>
            </Link>
          </motion.div>

          {/* Balanced 3-Column Footer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 py-16 md:py-20">
            {/* Brand Column */}
            <div className="md:col-span-5">
              <h3 className="text-2xl md:text-3xl font-extrabold tracking-[0.16em] uppercase bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500 mb-5">
                DILATION.
              </h3>
              <p className="text-gray-400 font-light text-sm leading-relaxed max-w-sm mb-8">
                Architectural Design &amp; Build Studio berbasis di Malang,
                Indonesia. Mengintegrasikan kreativitas, teknologi, dan
                eksekusi konstruksi presisi.
              </p>
              <div className="flex items-center gap-3">
                <a
                  href="https://instagram.com/dilation.design"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Dilation Design"
                  className="inline-flex items-center gap-2 border border-white/15 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-300 hover:bg-white hover:text-black transition-colors"
                >
                  Instagram
                </a>
                <button
                  type="button"
                  onClick={() => setWaModalOpen(true)}
                  className="inline-flex items-center gap-2 border border-white/15 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-300 hover:bg-white hover:text-black transition-colors"
                >
                  WhatsApp
                </button>
              </div>
            </div>

            {/* Navigation Column */}
            <div className="md:col-span-3">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500 mb-6">
                Navigation
              </h4>
              <ul className="space-y-4 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
                <li>
                  <a
                    href="#about"
                    className="hover:text-white transition-colors"
                  >
                    About Studio
                  </a>
                </li>
                <li>
                  <a
                    href="#project"
                    className="hover:text-white transition-colors"
                  >
                    Selected Works
                  </a>
                </li>
                <li>
                  <Link
                    href="/property-development"
                    className="hover:text-white transition-colors"
                  >
                    Property Development
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setWaModalOpen(true)}
                    className="hover:text-white transition-colors uppercase tracking-[0.2em]"
                  >
                    Start Project
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact Column */}
            <div className="md:col-span-4">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500 mb-6">
                Studio Contact
              </h4>
              <div className="space-y-5 text-sm font-light text-gray-400">
                <div className="flex items-start gap-3.5">
                  <svg
                    className="w-4 h-4 text-white mt-0.5 shrink-0"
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
                  <p className="leading-relaxed">
                    Perum Villa Joyo Agung L30,
                    <br />
                    Tlogomas, Malang
                  </p>
                </div>
                <a
                  href="mailto:hello@dilation.id"
                  className="flex items-center gap-3.5 hover:text-white transition-colors"
                >
                  <svg
                    className="w-4 h-4 text-white shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span>hello@dilation.id</span>
                </a>
                <a
                  href="tel:+6285742337452"
                  className="flex items-center gap-3.5 hover:text-white transition-colors"
                >
                  <svg
                    className="w-4 h-4 text-white shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span>+62 857-4233-7452</span>
                </a>
              </div>
            </div>
          </div>

          {/* Giant Subtle Architectural Wordmark */}
          <div
            aria-hidden="true"
            className="select-none pointer-events-none overflow-hidden pt-4 pb-6 text-center"
          >
            <span className="block text-[18vw] lg:text-[13.5rem] font-extrabold tracking-[0.06em] leading-[0.82] uppercase text-white/[0.04]">
              DILATION
            </span>
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-white/10">
            <p className="text-[10px] text-gray-500 uppercase tracking-[0.28em]">
              © 2026 Dilation Design &amp; Build · Malang
            </p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="text-[10px] text-gray-500 uppercase tracking-[0.25em] hover:text-white transition-colors"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <motion.button
        onClick={() => setWaModalOpen(true)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 320, damping: 20 }}
        className="fixed bottom-8 right-8 z-50 group flex items-center justify-center outline-none"
        aria-label="WhatsApp Enquiry"
      >
        <div className="absolute inset-0 bg-[#25D366] rounded-full animate-ping opacity-40 group-hover:opacity-60 transition-opacity duration-300" />
        <div className="relative bg-[#25D366] hover:bg-[#128C7E] text-white p-4 rounded-full shadow-[0_10px_30px_rgba(37,211,102,0.3)] transition-colors duration-300">
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.374-5.03c0-5.445 4.429-9.876 9.88-9.876 2.64 0 5.122 1.03 6.988 2.896a9.825 9.825 0 012.893 6.991c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        </div>
      </motion.button>

      {/* Start Project WhatsApp Modal */}
      <AnimatePresence>
        {waModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setWaModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.35, ease: easeOutExpo }}
              className="relative bg-[#0a0a0a] border border-white/10 w-full max-w-md p-10 shadow-2xl"
            >
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-2xl font-extrabold text-white uppercase tracking-tighter">
                  Start Project
                </h3>
                <p className="text-xs text-gray-500 mt-2 font-light">
                  Isi form untuk terhubung dengan Admin.
                </p>
              </div>
              <button
                onClick={() => setWaModalOpen(false)}
                className="text-gray-500 hover:text-white text-3xl transition-colors"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleWaSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                  Nama Anda
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-black/50 border border-white/10 text-white px-5 py-4 text-sm focus:outline-none focus:border-white/50 transition-colors placeholder-gray-700"
                  placeholder="Nama Lengkap"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                  Kebutuhan
                </label>
                <select
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className="w-full bg-black/50 border border-white/10 text-white px-5 py-4 text-sm focus:outline-none focus:border-white/50 transition-colors"
                >
                  <option value="General Question">Tanya-tanya dulu</option>
                  <option value="Architectural Design">
                    Jasa Desain Arsitek
                  </option>
                  <option value="Interior Design">Desain Interior</option>
                  <option value="Construction">
                    Kontraktor (Bangun Fisik)
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                  Lokasi Proyek
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  className="w-full bg-black/50 border border-white/10 text-white px-5 py-4 text-sm focus:outline-none focus:border-white/50 transition-colors placeholder-gray-700"
                  placeholder="Kota / Daerah"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                  Pesan/Keluhan
                </label>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  className="w-full bg-black/50 border border-white/10 text-white px-5 py-4 text-sm focus:outline-none focus:border-white/50 transition-colors placeholder-gray-700"
                  placeholder="Ceritakan rencana Anda..."
                />
              </div>
              <button
                type="submit"
                className="w-full bg-white text-black font-extrabold uppercase tracking-widest py-5 hover:bg-gray-200 transition duration-300 flex justify-center items-center gap-3 mt-4 text-xs"
              >
                <span>Kirim ke WhatsApp</span>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </button>
            </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
