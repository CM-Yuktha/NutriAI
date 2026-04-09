import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Camera,
  Sparkles,
  BarChart3,
  Zap,
  ArrowRight,
  Utensils,
  Brain,
  Leaf,
  Star,
  TrendingUp,
  Shield,
} from "lucide-react";

/* ─── palette: warm amber / forest green / cream / charcoal ─── */
const FOOD_IMAGES = [
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80",
];

const MENU_ITEMS = [
  { name: "Seasonal Bowl", rating: 9.8, price: "18$", tag: "Chef's pick", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80" },
  { name: "Harvest Ramen", rating: 9.5, price: "22$", tag: "Best seller", img: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&q=80" },
  { name: "Garden Sushi", rating: 9.2, price: "26$", tag: "New", img: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400&q=80" },
];

const FEATURES = [
  { icon: Camera, title: "Snap & Detect", desc: "Photograph any dish — AI finds every ingredient in seconds.", accent: "#d97706" },
  { icon: Brain, title: "Deep Nutrition", desc: "50+ nutrients revealed including hidden micros and vitamins.", accent: "#059669" },
  { icon: BarChart3, title: "Weekly Trends", desc: "Visualize your eating patterns over time.", accent: "#b45309" },
  { icon: Leaf, title: "Health Insights", desc: "Personalized tips tuned to your dietary goals.", accent: "#065f46" },
];

const STEPS = [
  { n: "01", icon: Camera, title: "Capture Your Meal", desc: "Take or upload a photo — any angle works." },
  { n: "02", icon: Zap, title: "AI Does the Work", desc: "Vision + language models decode every ingredient." },
  { n: "03", icon: TrendingUp, title: "Get Your Insights", desc: "Full breakdown with health tips, served instantly." },
];

/* ─── Parallax helper ──────────────────────────────────────── */
function ParallaxLayer({ children, speed = 0.3, className = "" }: { children: React.ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, -1000 * speed]);
  const spring = useSpring(y, { stiffness: 80, damping: 20 });
  return (
    <motion.div ref={ref} style={{ y: spring }} className={className}>
      {children}
    </motion.div>
  );
}

/* ─── Stacking card section ────────────────────────────────── */
function StackingCards() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section ref={ref} className="relative" style={{ height: `${MENU_ITEMS.length * 60}vh` }}>
      <div className="sticky top-24 h-screen flex items-center justify-center overflow-hidden">
        <div className="relative w-full max-w-3xl mx-auto px-4">
          {/* section label */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
              style={{ background: "rgba(217,119,6,0.12)", color: "#d97706", border: "1px solid rgba(217,119,6,0.25)" }}>
              Top List
            </span>
            <h2 className="mt-3 text-4xl md:text-5xl font-black" style={{ fontFamily: "'Playfair Display', serif", color: "#1c1917" }}>
              Our Mainstay Menu
            </h2>
          </motion.div>

          {MENU_ITEMS.map((item, i) => {
            const start = i / MENU_ITEMS.length;
            const end = (i + 1) / MENU_ITEMS.length;
            const scale = useTransform(scrollYProgress, [start, end], [1, 0.92]);
            const opacity = useTransform(scrollYProgress, [start, Math.min(end + 0.1, 1)], [1, 0]);
            const yUp = useTransform(scrollYProgress, [start, end], [0, -60]);

            return (
              <motion.div
                key={item.name}
                style={{ scale, opacity, y: yUp, zIndex: i + 1, position: "absolute", width: "100%", left: 0 }}
                className="rounded-3xl overflow-hidden"
              >
                <div
                  className="relative flex items-center gap-6 p-6 md:p-8"
                  style={{
                    background: "rgba(255,252,245,0.72)",
                    backdropFilter: "blur(20px)",
                    WebkitBackdropFilter: "blur(20px)",
                    border: "1px solid rgba(217,119,6,0.18)",
                    boxShadow: "0 24px 60px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.6)",
                  }}
                >
                  {/* food image */}
                  <div className="relative flex-shrink-0 w-28 h-28 md:w-36 md:h-36 rounded-2xl overflow-hidden">
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 rounded-2xl" style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)" }} />
                  </div>

                  {/* info */}
                  <div className="flex-1">
                    <span className="inline-block mb-2 text-xs font-semibold px-3 py-0.5 rounded-full"
                      style={{ background: "rgba(5,150,105,0.1)", color: "#059669" }}>
                      {item.tag}
                    </span>
                    <h3 className="text-xl md:text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: "#1c1917" }}>
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                      <span className="font-bold text-amber-600">{item.rating}</span>
                    </div>
                  </div>

                  {/* price */}
                  <div className="text-right">
                    <p className="text-3xl font-black" style={{ color: "#d97706" }}>{item.price}</p>
                    <Link href="/analyze">
                      <Button size="sm" className="mt-2 rounded-full text-xs"
                        style={{ background: "linear-gradient(135deg,#d97706,#b45309)", border: "none", color: "#fff" }}>
                        Analyze
                      </Button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── Main page ────────────────────────────────────────────── */
export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(heroScroll, [0, 1], [0, 200]);

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: "#faf8f4", fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Google Fonts ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');

        .grain::after {
          content: '';
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 9999;
          opacity: 0.35;
        }

        .glass-card {
          background: rgba(255,252,245,0.68);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          border: 1px solid rgba(217,119,6,0.15);
          box-shadow: 0 8px 40px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.7);
        }

        .glass-dark {
          background: rgba(28,25,23,0.72);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          border: 1px solid rgba(255,255,255,0.08);
        }

        .neumorphic {
          background: #f0ede6;
          box-shadow: 6px 6px 14px #d9d6cf, -6px -6px 14px #ffffff;
          border-radius: 1.5rem;
        }

        .neumorphic-inset {
          background: #f0ede6;
          box-shadow: inset 4px 4px 10px #d9d6cf, inset -4px -4px 10px #ffffff;
          border-radius: 1rem;
        }

        .parallax-text {
          background: linear-gradient(135deg, #d97706 0%, #059669 50%, #b45309 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <div className="grain" />

      {/* ════════════════════════════════════════
          HERO
      ════════════════════════════════════════ */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden pt-20">

        {/* Background blobs (parallax) */}
        <ParallaxLayer speed={0.15} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[55vw] h-[55vw] rounded-full opacity-30"
            style={{ background: "radial-gradient(circle, #fde68a 0%, transparent 70%)" }} />
          <div className="absolute bottom-[-15%] left-[-10%] w-[50vw] h-[50vw] rounded-full opacity-20"
            style={{ background: "radial-gradient(circle, #6ee7b7 0%, transparent 70%)" }} />
        </ParallaxLayer>

        {/* Floating food orbs */}
        <ParallaxLayer speed={0.25} className="absolute inset-0 pointer-events-none">
          {FOOD_IMAGES.map((src, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full overflow-hidden"
              style={{
                width: `${120 + i * 40}px`,
                height: `${120 + i * 40}px`,
                top: `${15 + i * 22}%`,
                right: `${6 + i * 5}%`,
                boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
              }}
              animate={{ y: [0, -16, 0], rotate: [0, 3, 0] }}
              transition={{ duration: 6 + i * 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
            </motion.div>
          ))}
        </ParallaxLayer>

        {/* Hero content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            {/* badge */}
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full glass-card text-sm font-medium"
              style={{ color: "#b45309" }}>
              <Sparkles className="w-4 h-4" />
              Powered by Multimodal AI
            </motion.div>

            {/* headline */}
            <motion.h1 initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
              className="text-5xl md:text-7xl font-black leading-none mb-6"
              style={{ fontFamily: "'Playfair Display', serif", color: "#1c1917" }}>
              Know What <br />
              <span className="parallax-text italic">You Eat,</span>
              <br /> Instantly
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              className="text-lg md:text-xl mb-10 max-w-lg leading-relaxed" style={{ color: "#57534e" }}>
              Āhāra-Viśleṣaṇam uses AI vision to decode every ingredient and nutrient in your plate — snap a photo, get the full breakdown in under 5 seconds.
            </motion.p>

            {/* CTAs */}
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}
              className="flex flex-wrap gap-4">
              <Link href="/analyze">
                <Button size="lg" className="gap-2 h-14 px-8 text-base font-semibold rounded-2xl"
                  style={{ background: "linear-gradient(135deg,#d97706 0%,#b45309 100%)", border: "none", color: "#fff", boxShadow: "0 12px 32px rgba(217,119,6,0.35)" }}>
                  <Camera className="w-5 h-5" />
                  Analyze Food
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="gap-2 h-14 px-8 text-base font-semibold rounded-2xl glass-card"
                  style={{ border: "1px solid rgba(217,119,6,0.25)", color: "#92400e" }}>
                  <BarChart3 className="w-5 h-5" />
                  Dashboard
                </Button>
              </Link>
            </motion.div>

            {/* quick stats */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
              className="grid grid-cols-4 gap-4 mt-12 pt-8" style={{ borderTop: "1px solid rgba(217,119,6,0.15)" }}>
              {[
                { v: "85%", l: "Accuracy" },
                { v: "50+", l: "Nutrients" },
                { v: "100+", l: "Dishes" },
                { v: "<5s", l: "Analysis" },
              ].map((s, i) => (
                <motion.div key={s.l} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.06 }}>
                  <p className="text-2xl font-black" style={{ color: "#d97706" }}>{s.v}</p>
                  <p className="text-xs mt-0.5" style={{ color: "#78716c" }}>{s.l}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* right: large hero food card */}
          <motion.div initial={{ opacity: 0, scale: 0.9, x: 40 }} animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ delay: 0.18, type: "spring", stiffness: 80 }}
            className="hidden lg:block relative">
            <div className="relative rounded-3xl overflow-hidden"
              style={{ boxShadow: "0 40px 100px rgba(0,0,0,0.18)" }}>
              <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&q=85"
                alt="Hero food" className="w-full object-cover" style={{ height: "560px" }} />
              {/* overlay glass badge */}
              <div className="absolute bottom-6 left-6 right-6 glass-card rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg,#d97706,#b45309)" }}>
                  <Utensils className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-sm" style={{ color: "#1c1917" }}>Seasonal Harvest Bowl</p>
                  <p className="text-xs" style={{ color: "#78716c" }}>487 kcal · 12 ingredients detected</p>
                </div>
                <div className="ml-auto flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span className="font-bold text-sm text-amber-600">9.8</span>
                </div>
              </div>
            </div>

            {/* floating nutrient pill */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-6 -left-8 glass-card rounded-2xl px-4 py-3"
              style={{ boxShadow: "0 12px 30px rgba(0,0,0,0.12)" }}>
              <p className="text-xs font-semibold" style={{ color: "#78716c" }}>Protein</p>
              <p className="text-xl font-black" style={{ color: "#059669" }}>24g</p>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-4 -right-6 glass-card rounded-2xl px-4 py-3"
              style={{ boxShadow: "0 12px 30px rgba(0,0,0,0.12)" }}>
              <p className="text-xs font-semibold" style={{ color: "#78716c" }}>Calories</p>
              <p className="text-xl font-black" style={{ color: "#d97706" }}>487</p>
            </motion.div>
          </motion.div>
        </div>

        {/* scroll indicator */}
        <motion.div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }}>
          <span className="text-xs tracking-widest uppercase" style={{ color: "#a8a29e" }}>Scroll</span>
          <div className="w-px h-10 rounded-full" style={{ background: "linear-gradient(to bottom, #d97706, transparent)" }} />
        </motion.div>
      </section>

      {/* ════════════════════════════════════════
          FEATURES — neumorphic cards
      ════════════════════════════════════════ */}
      <section className="py-24 md:py-32" style={{ background: "#f0ede6" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <span className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
              style={{ background: "rgba(5,150,105,0.1)", color: "#059669", border: "1px solid rgba(5,150,105,0.2)" }}>
              How It Works
            </span>
            <h2 className="text-4xl md:text-5xl font-black" style={{ fontFamily: "'Playfair Display', serif", color: "#1c1917" }}>
              Your Personal <span className="parallax-text italic">Nutrition AI</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="neumorphic p-6 group cursor-default">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                  style={{ background: `linear-gradient(135deg, ${f.accent}22, ${f.accent}44)`, border: `1px solid ${f.accent}33` }}>
                  <f.icon className="w-7 h-7" style={{ color: f.accent }} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#1c1917", fontFamily: "'Playfair Display', serif" }}>
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "#78716c" }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          STACKING MENU CARDS
      ════════════════════════════════════════ */}
      <StackingCards />

      {/* ════════════════════════════════════════
          3-STEP PROCESS — full-width organic section
      ════════════════════════════════════════ */}
      <section className="py-24 md:py-36 relative overflow-hidden" style={{ background: "#1c1917" }}>
        {/* decorative blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/3 w-96 h-96 rounded-full opacity-15"
            style={{ background: "radial-gradient(circle, #d97706, transparent 70%)" }} />
          <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full opacity-10"
            style={{ background: "radial-gradient(circle, #059669, transparent 70%)" }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black" style={{ fontFamily: "'Playfair Display', serif", color: "#faf8f4" }}>
              Simple <span className="parallax-text italic">3-Step</span> Process
            </h2>
            <p className="mt-4 text-base" style={{ color: "#a8a29e" }}>
              Nutrition intelligence in the time it takes to pour coffee.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* connecting line */}
            <div className="hidden md:block absolute top-14 left-1/6 right-1/6 h-px"
              style={{ background: "linear-gradient(to right, transparent, #d97706, #059669, transparent)" }} />

            {STEPS.map((s, i) => (
              <motion.div key={s.n}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="glass-dark rounded-3xl p-8 text-center relative group"
                whileHover={{ y: -8 }}
              >
                {/* step number */}
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-6xl font-black opacity-10"
                  style={{ color: "#d97706", fontFamily: "'Playfair Display', serif" }}>
                  {s.n}
                </span>

                <div className="relative w-16 h-16 mx-auto mb-6 rounded-2xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg,#d97706,#b45309)", boxShadow: "0 8px 24px rgba(217,119,6,0.4)" }}>
                  <s.icon className="w-8 h-8 text-white" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: "#059669", color: "#fff" }}>
                    {i + 1}
                  </span>
                </div>

                <h3 className="text-xl font-bold mb-3" style={{ color: "#faf8f4", fontFamily: "'Playfair Display', serif" }}>
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "#a8a29e" }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          BEST DISH HIGHLIGHT (à la screenshot)
      ════════════════════════════════════════ */}
      <section className="py-24 md:py-32" style={{ background: "#faf8f4" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* image side */}
            <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="relative">
              <div className="rounded-3xl overflow-hidden"
                style={{ boxShadow: "0 32px 80px rgba(0,0,0,0.14)" }}>
                <img src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&q=85"
                  alt="Best dish" className="w-full object-cover" style={{ height: "460px" }} />
              </div>
              {/* floating badge */}
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-6 -right-6 glass-card rounded-2xl px-6 py-4"
                style={{ boxShadow: "0 16px 40px rgba(0,0,0,0.12)" }}>
                <p className="text-xs font-semibold mb-1" style={{ color: "#78716c" }}>AI Detected</p>
                <p className="text-2xl font-black" style={{ color: "#059669" }}>14 ingredients</p>
                <p className="text-xs mt-0.5" style={{ color: "#a8a29e" }}>in 4.2 seconds</p>
              </motion.div>
            </motion.div>

            {/* text side */}
            <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
                style={{ background: "rgba(217,119,6,0.1)", color: "#d97706", border: "1px solid rgba(217,119,6,0.2)" }}>
                Best For Analysis
              </span>
              <h2 className="text-4xl md:text-5xl font-black mb-6"
                style={{ fontFamily: "'Playfair Display', serif", color: "#1c1917" }}>
                Complex Dishes, <br />
                <span className="parallax-text italic">Zero Guesswork</span>
              </h2>
              <p className="text-base leading-relaxed mb-8" style={{ color: "#57534e" }}>
                Even the most layered recipes — ramen, grain bowls, sushi platters — are decoded instantly.
                Our AI catches hidden seasonings, oils, and garnishes that other apps miss.
              </p>

              {/* trust pillars */}
              <div className="space-y-4 mb-10">
                {[
                  { icon: Shield, label: "85% ingredient accuracy" },
                  { icon: Zap, label: "Under 5 seconds per analysis" },
                  { icon: Leaf, label: "50+ nutrients including micros" },
                ].map((p) => (
                  <div key={p.label} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(5,150,105,0.1)" }}>
                      <p.icon className="w-4 h-4" style={{ color: "#059669" }} />
                    </div>
                    <span className="font-medium" style={{ color: "#44403c" }}>{p.label}</span>
                  </div>
                ))}
              </div>

              <Link href="/analyze">
                <Button size="lg" className="gap-2 h-14 px-8 text-base font-semibold rounded-2xl"
                  style={{ background: "linear-gradient(135deg,#059669,#065f46)", border: "none", color: "#fff", boxShadow: "0 12px 32px rgba(5,150,105,0.35)" }}>
                  <Camera className="w-5 h-5" />
                  Try It Free
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          CTA BANNER
      ════════════════════════════════════════ */}
      <section className="py-20" style={{ background: "#f0ede6" }}>
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="neumorphic p-12">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#d97706,#b45309)", boxShadow: "0 12px 32px rgba(217,119,6,0.35)" }}>
              <Utensils className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-black mb-4"
              style={{ fontFamily: "'Playfair Display', serif", color: "#1c1917" }}>
              Start Your Nutrition Journey
            </h2>
            <p className="text-base mb-8 max-w-lg mx-auto" style={{ color: "#78716c" }}>
              Snap your next meal and discover exactly what you're eating — no guesswork, no calorie counting apps, just AI truth.
            </p>
            <Link href="/analyze">
              <Button size="lg" className="gap-2 h-14 px-10 text-base font-semibold rounded-2xl"
                style={{ background: "linear-gradient(135deg,#d97706,#b45309)", border: "none", color: "#fff", boxShadow: "0 12px 32px rgba(217,119,6,0.35)" }}>
                <Camera className="w-5 h-5" />
                Analyze Now
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════ */}
      <footer className="py-10" style={{ borderTop: "1px solid rgba(217,119,6,0.12)", background: "#faf8f4" }}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#d97706,#b45309)" }}>
              <Utensils className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold" style={{ fontFamily: "'Playfair Display', serif", color: "#1c1917" }}>Āhāra-Viśleṣaṇam</span>
          </div>
          <p className="text-sm" style={{ color: "#a8a29e" }}>
            AI-powered food recognition &amp; nutrition — by Yuktha ❤️
          </p>
          <div className="flex gap-2">
            {[ "Membership"].map((s) => (
              <span key={s} className="text-xs px-3 py-1 rounded-full" style={{ background: "rgba(217,119,6,0.08)", color: "#b45309" }}>
                {s}
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}