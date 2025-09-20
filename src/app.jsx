import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sparkles, Gift } from "lucide-react";

const ASSET_BASE = import.meta.env.BASE_URL;
const IMAGES = [
  `${ASSET_BASE}mei1.jpg`,
  `${ASSET_BASE}mei2.jpg`,
  `${ASSET_BASE}mei3.jpg`,
  `${ASSET_BASE}mei4.jpg`,
];
const AUDIO_SRC = `${ASSET_BASE}song.mp3`;
const TEXT_LINES = [
  "Cieee Ulang Tahun wkwkwk",
  "Semoga semua doa serta harapan mu dapat dikabulkan ya dan juga semoga senyum mu tidak luntur di hari ini.",
  "Terima kasih sudah bisa bertahan hingga sejauh ini dan terima kasih sudah mau menjadi kan gw salah satu teman lu",
  "Oh iya satu harapan lagi semoga bahagia lu juga bertahan lama ya, selamat merayakan hari ini, karena dirimu patut dirayakan",
  "God Bless Uuuuuuu xixixi"
];

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function useInterval(callback, delay) {
  const savedRef = useRef(() => {});
  useEffect(() => {
    savedRef.current = callback;
  }, [callback]);
  useEffect(() => {
    if (delay == null) return;
    const id = setInterval(() => savedRef.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

const FloatingHearts = () => {
  const hearts = new Array(16).fill(0).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: 12 + Math.random() * 20,
    delay: Math.random() * 6,
    duration: 12 + Math.random() * 10,
    opacity: 0.25 + Math.random() * 0.5
  }));
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {hearts.map((h) => (
        <motion.div
          key={h.id}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "-20%", opacity: h.opacity }}
          transition={{ repeat: Infinity, duration: h.duration, delay: h.delay, ease: "easeInOut" }}
          style={{ left: `${h.left}%` }}
          className="absolute text-green-400"
        >
          <Heart className="drop-shadow" style={{ width: h.size, height: h.size }} />
        </motion.div>
      ))}
    </div>
  );
};

const Confetti = ({ trigger }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!trigger || !ref.current) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    let rid = 0;
    const particles = Array.from({ length: 140 }).map(() => ({
      x: Math.random() * w,
      y: -20 - Math.random() * h * 0.5,
      r: 3 + Math.random() * 5,
      vx: -2 + Math.random() * 4,
      vy: 2 + Math.random() * 3,
      a: Math.random() * Math.PI,
      spin: -0.2 + Math.random() * 0.4
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.spin;
        if (p.y > h + 10) p.y = -10;
        if (p.x < -10) p.x = w + 10;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = `hsl(${(p.y / h) * 120}, 70%, 50%)`;
        ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
        ctx.restore();
      });
      rid = requestAnimationFrame(draw);
    };
    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    draw();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(rid);
      window.removeEventListener("resize", onResize);
      ctx && ctx.clearRect(0, 0, w, h);
    };
  }, [trigger]);
  return (
    <canvas ref={ref} className="pointer-events-none fixed inset-0 z-40" style={{ opacity: trigger ? 1 : 0, transition: "opacity 800ms ease" }} />
  );
};

const Typewriter = ({ lines, start, speed = 28 }) => {
  const [text, setText] = useState("");
  const [i, setI] = useState(0);
  const [line, setLine] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (line >= lines.length) return;
    const current = lines[line];
    if (i <= current.length) {
      const id = setTimeout(() => {
        setText(current.slice(0, i));
        setI(i + 1);
      }, speed);
      return () => clearTimeout(id);
    } else {
      const id2 = setTimeout(() => {
        setLine(line + 1);
        setI(0);
        setText("");
      }, 900);
      return () => clearTimeout(id2);
    }
  }, [start, i, line, lines, speed]);
  const previous = useMemo(() => lines.slice(0, line), [line, lines]);
  return (
    <div className="space-y-2">
      {previous.map((l, idx) => (
        <p key={idx} className="text-center text-base md:text-lg leading-relaxed opacity-90">{l}</p>
      ))}
      {line < lines.length && (
        <p className="text-center text-base md:text-lg leading-relaxed">
          {text}
          <span className="inline-block w-2 h-5 bg-white/80 align-[-2px] ml-0.5 animate-pulse rounded-sm" />
        </p>
      )}
    </div>
  );
};

const Slideshow = ({ images, playing }) => {
  const [idx, setIdx] = useState(0);
  useInterval(() => {
    if (!playing) return;
    setIdx((p) => (p + 1) % images.length);
  }, 3500);
  const startX = useRef(null);
  const onTouchStart = (e) => (startX.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (startX.current == null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    if (Math.abs(dx) > 40) {
      setIdx((p) => (dx > 0 ? (p - 1 + images.length) % images.length : (p + 1) % images.length));
    }
    startX.current = null;
  };
  return (
    <div className="relative aspect-[10/13] w-full overflow-hidden rounded-3xl shadow-xl" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <AnimatePresence initial={false}>
        <motion.img
          key={images[idx]}
          src={images[idx]}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.7 }}
          onError={(e) => (e.currentTarget.style.opacity = "0.2")}
          alt="Memoi"
        />
      </AnimatePresence>
      <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1.5">
        {images.map((_, i) => (
          <div key={i} className={`h-1.5 w-6 rounded-full ${i === idx ? "bg-white" : "bg-white/40"}`} />
        ))}
      </div>
    </div>
  );
};

export default function BirthdayForMemoi() {
  const [opened, setOpened] = useState(false);
  const [readVersion, setReadVersion] = useState(0);
  const audioRef = useRef(null);

  const handleOpen = () => {
    if (!opened) {
      setOpened(true);
      setReadVersion((v) => v + 1);
      if (audioRef.current) {
        audioRef.current.volume = 0.3;
        audioRef.current.play().catch(() => {});
      }
    } else {
      setReadVersion((v) => v + 1);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-400 via-emerald-500 to-green-700 text-white relative overflow-hidden">
      <FloatingHearts />
      <Confetti trigger={opened} />
      <main className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 px-4 pt-28 pb-24 md:grid-cols-2">
        <div className="order-2 md:order-1">
          <Slideshow images={IMAGES} playing={opened} />
        </div>
        <div className="order-1 md:order-2">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7 }} className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-sm">
              <Gift className="h-4 w-4" /> 20 September... don't forget to celebrate ur day~
            </div>
            <h1 className="text-4xl md:text-6xl font-black leading-[1.05] drop-shadow-sm text-center md:text-left">
              Happy Birthday,
              <br />
              Memoi!
            </h1>
            {!opened ? (
              <p className="max-w-prose text-base md:text-lg opacity-90 text-center md:text-left">Reveal Me~</p>
            ) : (
              <div className="bg-white/10 rounded-2xl p-4 md:p-5 shadow-lg">
                <Typewriter key={readVersion} start={true} lines={TEXT_LINES} />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button onClick={handleOpen} className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-green-700 hover:brightness-95 active:scale-[0.98] transition shadow-lg">
                <Sparkles className="h-4 w-4" /> {opened ? "Re-read Wishes" : "Open the Surprise"}
              </button>
            </div>
          </motion.div>
        </div>
      </main>
      <footer className="mx-auto max-w-5xl px-4 pb-10">
        <p className="text-center text-sm md:text-base opacity-90">“i'm sorry i couldn't give you a gift right now” — Acel</p>
      </footer>
      <audio ref={audioRef} src={AUDIO_SRC} preload="auto" loop />
    </div>
  );
}