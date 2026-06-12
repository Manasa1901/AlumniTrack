"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

/* ══════════════════════════════════════════
   CANVAS PARTICLE BACKGROUND
══════════════════════════════════════════ */
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let animId: number;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    type Particle = {
      x: number; y: number; vx: number; vy: number;
      r: number; alpha: number; color: string;
    };

    const colors = ["#818cf8", "#a78bfa", "#38bdf8", "#6366f1", "#c084fc"];
    const particles: Particle[] = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.6 + 0.1,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(129,140,248,${0.15 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.alpha * 255).toString(16).padStart(2, "0");
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }} />;
}

/* ══════════════════════════════════════════
   TYPEWRITER
══════════════════════════════════════════ */
function Typewriter({ words }: { words: string[] }) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [del, setDel] = useState(false);

  useEffect(() => {
    const word = words[idx % words.length];
    const t = setTimeout(() => {
      if (!del) {
        setText(word.slice(0, text.length + 1));
        if (text.length + 1 === word.length) setTimeout(() => setDel(true), 1600);
      } else {
        setText(word.slice(0, text.length - 1));
        if (text.length === 0) { setDel(false); setIdx((i) => i + 1); }
      }
    }, del ? 35 : 75);
    return () => clearTimeout(t);
  }, [text, del, idx, words]);

  return (
    <span className="grad-text">
      {text}
      <span className="inline-block w-0.5 h-[1em] bg-indigo-400 ml-1 align-middle"
        style={{ animation: "cursorBlink 1s step-end infinite" }} />
    </span>
  );
}

/* ══════════════════════════════════════════
   ANIMATED COUNTER
══════════════════════════════════════════ */
function Counter({ end, suffix = "" }: { end: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        const dur = 2000, fps = 60;
        const step = end / (dur / (1000 / fps));
        let cur = 0;
        const t = setInterval(() => {
          cur += step;
          if (cur >= end) { setVal(end); clearInterval(t); }
          else setVal(Math.floor(cur));
        }, 1000 / fps);
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [end]);

  return <span ref={ref}>{val}{suffix}</span>;
}

/* ══════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════ */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const links = ["Features", "How It Works", "Portals", "Testimonials"];

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
      scrolled ? "py-3 bg-[#020817]/90 backdrop-blur-xl border-b border-white/5 shadow-lg shadow-black/20"
               : "py-5 bg-transparent"
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-indigo-500/40">
            AT
          </div>
          <span className="font-black text-lg text-white tracking-tight">
            Alumni<span className="grad-text">Track</span>
          </span>
        </div>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`}
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors duration-200">
              {l}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link href="/login"
            className="text-sm font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition">
            Sign In
          </Link>
          <Link href="/register"
            className="btn-shimmer relative text-sm font-bold text-white px-5 py-2.5 rounded-xl overflow-hidden"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
            <span className="relative z-10">Get Started →</span>
          </Link>
        </div>

        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white p-2">
          <div className={`w-5 h-0.5 bg-white mb-1 transition-all ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`} />
          <div className={`w-5 h-0.5 bg-white mb-1 transition-all ${menuOpen ? "opacity-0" : ""}`} />
          <div className={`w-5 h-0.5 bg-white transition-all ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`} />
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden glass-dark border-t border-white/5 px-6 py-5 space-y-3 anim-slide-down">
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`}
              onClick={() => setMenuOpen(false)}
              className="block text-sm font-medium text-slate-300 py-1">
              {l}
            </a>
          ))}
          <div className="flex gap-3 pt-3 border-t border-white/5">
            <Link href="/login" className="flex-1 text-center glass-dark text-sm font-semibold text-white py-2.5 rounded-xl">Sign In</Link>
            <Link href="/register" className="flex-1 text-center text-sm font-bold text-white py-2.5 rounded-xl"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>Get Started</Link>
          </div>
        </div>
      )}
    </nav>
  );
}

/* ══════════════════════════════════════════
   HERO FLOATING CARD
══════════════════════════════════════════ */
function HeroCard() {
  const skills = ["React", "Node.js", "TypeScript", "AWS", "Docker", "Python"];
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % skills.length), 1200);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative anim-tilt">
      {/* Glow behind card */}
      <div className="absolute inset-0 rounded-2xl blur-3xl opacity-40 anim-pulse2"
        style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6, #38bdf8)" }} />

      <div className="relative glass-dark rounded-2xl p-6 w-[340px] border-glow">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/40">
            P
          </div>
          <div className="flex-1">
            <p className="font-bold text-white text-sm">Priya Sharma</p>
            <p className="text-xs text-slate-400">CSE · Final Year</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Readiness</p>
            <p className="text-lg font-black text-emerald-400">88%</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-5">
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>Placement Score</span><span className="text-emerald-400 font-semibold">88 / 100</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-1000"
              style={{ width: "88%", background: "linear-gradient(90deg, #6366f1, #38bdf8)" }} />
          </div>
        </div>

        {/* Skills */}
        <div className="mb-5">
          <p className="text-xs font-semibold text-slate-400 mb-2">Matched Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((s, i) => (
              <span key={s} className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-all duration-300 ${
                i === active
                  ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/40 scale-105"
                  : "bg-white/10 text-slate-300"
              }`}>
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Jobs */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-400">Top Matches</p>
          {[
            { co: "Google", role: "SWE Intern", score: 94, color: "#34d399" },
            { co: "Amazon", role: "Backend Eng.", score: 87, color: "#818cf8" },
          ].map((j) => (
            <div key={j.co} className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2">
              <div>
                <p className="text-xs font-bold text-white">{j.role}</p>
                <p className="text-xs text-slate-500">{j.co}</p>
              </div>
              <span className="text-sm font-black" style={{ color: j.color }}>{j.score}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Floating mini cards */}
      <div className="absolute -top-5 -right-8 glass-dark rounded-2xl px-4 py-3 shadow-2xl anim-float3 border border-indigo-500/20">
        <p className="text-xs text-slate-400">New Match 🎯</p>
        <p className="text-sm font-black text-white">Microsoft · 91%</p>
      </div>
      <div className="absolute -bottom-5 -left-8 glass-dark rounded-2xl px-4 py-3 shadow-2xl border border-violet-500/20"
        style={{ animation: "float2 6s ease-in-out infinite" }}>
        <p className="text-xs text-slate-400">🧠 Skill Gap</p>
        <p className="text-sm font-black text-emerald-400">+3 skills added</p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN EXPORT
══════════════════════════════════════════ */
export default function LandingClient() {

  const features = [
    { icon: "🎓", title: "Student Portal", desc: "Track skills, match jobs, analyze gaps, and monitor your placement readiness score in real-time.", grad: "from-indigo-500 to-blue-500" },
    { icon: "👔", title: "Alumni Network", desc: "Offer mentorship, manage electives, and guide the next generation from your own portal.", grad: "from-violet-500 to-purple-600" },
    { icon: "🏢", title: "Officer Dashboard", desc: "Manage students, companies, job postings, and view live placement analytics.", grad: "from-cyan-500 to-blue-500" },
    { icon: "🧠", title: "AI Skill Analysis", desc: "Upload your resume — our engine scans it, detects skills, finds gaps, and scores your readiness.", grad: "from-pink-500 to-rose-500" },
    { icon: "💼", title: "Job Matching Engine", desc: "Intelligent 0-100 scoring algorithm pairs each student with the most relevant opportunities.", grad: "from-amber-500 to-orange-500" },
    { icon: "📊", title: "Live Analytics", desc: "Real-time charts for readiness distribution, top skills, department performance, and alumni placement.", grad: "from-emerald-500 to-teal-500" },
  ];

  const steps = [
    { n: "01", icon: "✍️", title: "Create Account", desc: "Register as Student, Alumni, or Placement Officer in under a minute." },
    { n: "02", icon: "🧩", title: "Build Profile", desc: "Add department, skills, experience and career details to your profile." },
    { n: "03", icon: "📄", title: "Upload Resume", desc: "AI engine scans your resume, detects all your skills automatically." },
    { n: "04", icon: "🚀", title: "Get Matched", desc: "Receive ranked job matches, skill gap report, and readiness score instantly." },
  ];

  const portals = [
    { title: "Student", icon: "🎓", grad: "from-indigo-600 to-blue-600", glow: "rgba(99,102,241,0.3)",
      items: ["Resume Upload & AI Scan", "Skill Gap Analysis", "Job Match Scores 0-100", "Readiness Score Tracker", "Mentorship Requests"] },
    { title: "Alumni", icon: "👔", grad: "from-violet-600 to-purple-600", glow: "rgba(139,92,246,0.3)",
      items: ["Profile & Career Showcase", "Accept / Reject Mentees", "Electives Management", "Mentee Dashboard", "Alumni Network"] },
    { title: "Officer", icon: "🏢", grad: "from-cyan-600 to-blue-600", glow: "rgba(6,182,212,0.3)",
      items: ["Student Overview & Search", "Company Hiring Tracker", "Job Posting Management", "Analytics Dashboard", "Placement Reports"] },
  ];

  const testimonials = [
    { name: "Priya Sharma", role: "CSE Student, 4th Year", init: "P", grad: "from-indigo-500 to-blue-500",
      quote: "AlumniTrack helped me identify exactly what skills I was missing. My readiness jumped from 42% to 88% in just 2 months!" },
    { name: "Rahul Verma", role: "Software Engineer, Google", init: "R", grad: "from-violet-500 to-purple-500",
      quote: "Being a mentor on this platform is incredibly rewarding. I've personally helped 12 students land their dream jobs." },
    { name: "Dr. Anitha Rao", role: "Placement Officer", init: "A", grad: "from-cyan-500 to-teal-500",
      quote: "The analytics dashboard gave us unprecedented visibility into student readiness. Our placement rate improved by 35%." },
  ];

  const stats = [
    { val: 500, suf: "+", label: "Students Placed", icon: "🎓" },
    { val: 120, suf: "+", label: "Partner Companies", icon: "🏢" },
    { val: 95,  suf: "%", label: "Satisfaction Rate", icon: "⭐" },
    { val: 3,   suf: "x", label: "Faster Matching", icon: "⚡" },
  ];

  return (
    <div className="bg-[#020817] text-white selection:bg-indigo-500/30">
      <Navbar />

      {/* ══ HERO ══ */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Canvas particles */}
        <ParticleCanvas />

        {/* Aurora background */}
        <div className="absolute inset-0" style={{ zIndex: 0 }}>
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-20 anim-blob anim-float1"
            style={{ background: "radial-gradient(circle, #6366f1, transparent 70%)" }} />
          <div className="absolute top-[10%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-15 anim-blob anim-float2"
            style={{ background: "radial-gradient(circle, #8b5cf6, transparent 70%)" }} />
          <div className="absolute bottom-[-10%] left-[30%] w-[400px] h-[400px] rounded-full opacity-10 anim-blob"
            style={{ background: "radial-gradient(circle, #38bdf8, transparent 70%)" }} />
        </div>

        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ zIndex: 2,
          backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "80px 80px" }} />

        <div className="relative max-w-7xl mx-auto px-6 pt-28 pb-16 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center" style={{ zIndex: 3 }}>
          {/* Left */}
          <div>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-semibold mb-6 anim-fade-up">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/60" style={{ animation: "pulse2 2s ease-in-out infinite" }} />
              AI-Powered Placement Platform · Now Live
            </div>

            <h1 className="text-5xl xl:text-6xl font-black leading-[1.08] mb-6 anim-fade-up d-100">
              The smarter way to{" "}
              <br className="hidden lg:block" />
              bridge{" "}
              <Typewriter words={["Talent & Jobs", "Students & Alumni", "Skills & Careers", "You & Success"]} />
            </h1>

            <p className="text-slate-400 text-lg leading-relaxed mb-8 max-w-lg anim-fade-up d-200">
              One intelligent platform for students, alumni, and placement officers — with AI skill analysis, real-time job matching, and powerful analytics.
            </p>

            <div className="flex flex-wrap gap-4 mb-10 anim-fade-up d-300">
              <Link href="/register"
                className="btn-shimmer group relative inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold text-white overflow-hidden shadow-xl shadow-indigo-500/25 transition-all duration-300 hover:shadow-indigo-500/50 hover:scale-105"
                style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
                <span className="relative z-10">Start for Free</span>
                <span className="relative z-10 transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
              <Link href="/login"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-slate-300 border border-white/10 hover:border-white/30 hover:text-white hover:bg-white/5 transition-all duration-300">
                Sign In
              </Link>
            </div>

            {/* Mini stats */}
            <div className="flex gap-8 anim-fade-up d-400">
              {[["500+", "Students"], ["120+", "Companies"], ["95%", "Happy Users"]].map(([v, l]) => (
                <div key={l}>
                  <p className="text-2xl font-black grad-text">{v}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right */}
          <div className="hidden lg:flex justify-center items-center anim-fade-up d-500">
            <HeroCard />
          </div>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-slate-600" style={{ zIndex: 3 }}>
          <div className="w-5 h-8 rounded-full border border-slate-700 flex items-start justify-center p-1">
            <div className="w-1 h-2 rounded-full bg-slate-500" style={{ animation: "float3 2s ease-in-out infinite" }} />
          </div>
        </div>
      </section>

      {/* ══ STATS ══ */}
      <section className="py-16 border-y border-white/5 relative overflow-hidden">
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, #020817, #0a0f24, #020817)" }} />
        <div className="relative max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((s, i) => (
            <div key={i} className="anim-count" style={{ animationDelay: `${i * 0.12}s` }}>
              <div className="text-3xl mb-2">{s.icon}</div>
              <p className="text-4xl font-black grad-text">
                <Counter end={s.val} suffix={s.suf} />
              </p>
              <p className="text-sm text-slate-500 mt-1 font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══ FEATURES ══ */}
      <section id="features" className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#030a1a]" />
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: "radial-gradient(circle, #6366f1, transparent)" }} />

        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold text-indigo-400 uppercase tracking-[0.2em] bg-indigo-500/10 border border-indigo-500/20 px-4 py-2 rounded-full mb-4 anim-fade-up">
              Features
            </span>
            <h2 className="text-4xl lg:text-5xl font-black mb-4 anim-fade-up d-100">
              Everything you need,{" "}
              <span className="grad-text">nothing you don&apos;t</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto anim-fade-up d-200">
              Purpose-built tools for every role — students, alumni, and placement officers each get a tailored portal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <div key={i}
                className="card-hover glass-dark rounded-2xl p-6 group cursor-default anim-fade-up"
                style={{ animationDelay: `${i * 0.08}s` }}>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.grad} flex items-center justify-center text-2xl mb-4 shadow-lg transition-transform duration-300 group-hover:scale-110`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Learn more <span>→</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ HOW IT WORKS ══ */}
      <section id="how-it-works" className="py-28 relative overflow-hidden">
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, #020817 0%, #060d20 50%, #020817 100%)" }} />

        {/* Animated line */}
        <div className="absolute top-1/2 left-0 right-0 h-px opacity-10"
          style={{ background: "linear-gradient(90deg, transparent, #6366f1, #8b5cf6, #38bdf8, transparent)" }} />

        <div className="relative max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold text-violet-400 uppercase tracking-[0.2em] bg-violet-500/10 border border-violet-500/20 px-4 py-2 rounded-full mb-4 anim-fade-up">
              How It Works
            </span>
            <h2 className="text-4xl lg:text-5xl font-black anim-fade-up d-100">
              Up and running in{" "}
              <span className="grad-text">4 simple steps</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="relative text-center anim-fade-up" style={{ animationDelay: `${i * 0.12}s` }}>
                {/* Connector */}
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-[60%] right-[-40%] h-px"
                    style={{ background: "linear-gradient(90deg, rgba(99,102,241,0.4), transparent)" }} />
                )}
                <div className="step-num w-20 h-20 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-5 shadow-2xl relative">
                  <span>{s.icon}</span>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#020817] border border-indigo-500/50 text-xs font-black text-indigo-400 flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-bold text-white mb-2">{s.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ PORTALS ══ */}
      <section id="portals" className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#030a1a]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-64 blur-3xl opacity-10 rounded-full"
          style={{ background: "linear-gradient(90deg, #6366f1, #8b5cf6, #38bdf8)" }} />

        <div className="relative max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold text-cyan-400 uppercase tracking-[0.2em] bg-cyan-500/10 border border-cyan-500/20 px-4 py-2 rounded-full mb-4 anim-fade-up">
              Portals
            </span>
            <h2 className="text-4xl lg:text-5xl font-black anim-fade-up d-100">
              A tailored experience{" "}
              <span className="grad-text">for every role</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {portals.map((p, i) => (
              <div key={i}
                className="card-hover relative glass-dark rounded-2xl p-7 group anim-zoom-in"
                style={{ animationDelay: `${i * 0.15}s` }}>
                {/* Glow */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"
                  style={{ background: `radial-gradient(circle at 50% 0%, ${p.glow}, transparent 70%)` }} />

                <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${p.grad} flex items-center justify-center text-2xl mb-5 shadow-2xl transition-transform duration-300 group-hover:scale-110`}
                  style={{ boxShadow: `0 8px 32px ${p.glow}` }}>
                  {p.icon}
                </div>

                <h3 className="text-xl font-bold text-white mb-1">{p.title} Portal</h3>
                <div className="w-8 h-0.5 mb-4 rounded-full" style={{ background: `linear-gradient(90deg, ${p.glow.replace("0.3)", "1)")}, transparent)` }} />

                <ul className="space-y-2.5 mb-6">
                  {p.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ background: `linear-gradient(135deg, ${p.glow.replace("0.3)", "1)")}, #818cf8)` }} />
                      {item}
                    </li>
                  ))}
                </ul>

                <Link href="/register"
                  className={`btn-shimmer relative block text-center text-sm font-bold text-white py-3 rounded-xl overflow-hidden transition-all duration-300 group-hover:shadow-lg bg-gradient-to-r ${p.grad}`}
                  style={{ boxShadow: `0 4px 20px ${p.glow}` }}>
                  Get Started →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TESTIMONIALS ══ */}
      <section id="testimonials" className="py-28 relative overflow-hidden">
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, #020817, #060d20, #020817)" }} />

        <div className="relative max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-full mb-4 anim-fade-up">
              Testimonials
            </span>
            <h2 className="text-4xl lg:text-5xl font-black anim-fade-up d-100">
              Loved by{" "}
              <span className="grad-text">thousands</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i}
                className="card-hover glass-dark rounded-2xl p-6 relative overflow-hidden anim-fade-up"
                style={{ animationDelay: `${i * 0.12}s` }}>
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-5"
                  style={{ background: `linear-gradient(135deg, #6366f1, #8b5cf6)` }} />

                {/* Stars */}
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <span key={j} className="text-amber-400 text-sm">★</span>
                  ))}
                </div>

                <p className="text-slate-300 text-sm leading-relaxed mb-6 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>

                <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${t.grad} flex items-center justify-center text-white font-bold text-sm shadow-lg shrink-0`}>
                    {t.init}
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA ══ */}
      <section className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#030a1a]" />

        {/* Animated aurora background for CTA */}
        <div className="absolute inset-0 opacity-20 anim-aurora"
          style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6, #38bdf8, #6366f1)", backgroundSize: "400% 400%" }} />

        {/* Noise */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />

        {/* Glowing orbs */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-64 h-64 rounded-full blur-3xl opacity-20 anim-pulse2"
          style={{ background: "radial-gradient(circle, #6366f1, transparent)" }} />
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-64 h-64 rounded-full blur-3xl opacity-20 anim-pulse2"
          style={{ background: "radial-gradient(circle, #8b5cf6, transparent)", animationDelay: "1s" }} />

        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-sm font-semibold text-white mb-6 anim-fade-up">
            🚀 Join 500+ students already using AlumniTrack
          </div>

          <h2 className="text-5xl lg:text-6xl font-black leading-tight mb-6 anim-fade-up d-100">
            Ready to land your{" "}
            <span className="grad-text">dream job?</span>
          </h2>

          <p className="text-slate-300 text-lg mb-10 anim-fade-up d-200">
            Create your free account today and let AI guide you from campus to career.
          </p>

          <div className="flex flex-wrap justify-center gap-4 anim-fade-up d-300">
            <Link href="/register"
              className="btn-shimmer relative group inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-bold text-white overflow-hidden shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 transition-all duration-300"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
              <span className="relative z-10">Create Free Account</span>
              <span className="relative z-10 transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
            <Link href="/login"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold text-white border border-white/15 hover:border-white/40 hover:bg-white/5 transition-all duration-300">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="border-t border-white/5 py-10 bg-[#020817]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-xs">
              AT
            </div>
            <span className="font-black text-white">Alumni<span className="grad-text">Track</span></span>
          </div>

          <div className="flex gap-8 text-sm text-slate-500">
            {["Features", "How It Works", "Portals", "Testimonials"].map((l) => (
              <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`}
                className="hover:text-white transition-colors duration-200">{l}</a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-semibold text-slate-400 hover:text-white transition">Sign In</Link>
            <Link href="/register"
              className="text-sm font-bold text-white px-4 py-2 rounded-xl transition hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
              Get Started
            </Link>
          </div>
        </div>
        <p className="text-center text-xs text-slate-700 mt-8">
          © {new Date().getFullYear()} AlumniTrack. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
