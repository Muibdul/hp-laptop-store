import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const FALLBACK = "/placeholder-laptop.svg";

const onError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK;
};

export default function ProductGallery({ images = [], name, interval = 2000 }) {
  const list = images.length ? images : [FALLBACK];
  const multiple = list.length > 1;
  const reduceMotion = useReducedMotion();

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const current = index % list.length;
  const go = (i) => setIndex((i + list.length) % list.length);

  // Auto-advance. Because `index` is a dependency, clicking a thumbnail
  // or an arrow restarts the 2-second countdown.
  useEffect(() => {
    if (!multiple || paused || reduceMotion) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % list.length), interval);
    return () => clearTimeout(timer);
  }, [index, multiple, paused, reduceMotion, list.length, interval]);

  const arrow =
    "absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow transition hover:bg-white";

  return (
    <div>
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-white"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Swipe left/right on phones */}
        <motion.div
          className={`h-full w-full ${multiple ? "cursor-grab active:cursor-grabbing" : ""}`}
          drag={multiple ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            if (info.offset.x < -50) go(current + 1);
            else if (info.offset.x > 50) go(current - 1);
          }}
        >
          <AnimatePresence initial={false}>
            <motion.img
              key={list[current]}
              src={list[current]}
              alt={`${name} - view ${current + 1}`}
              onError={onError}
              draggable={false}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0 h-full w-full select-none object-contain p-6"
            />
          </AnimatePresence>
        </motion.div>

        {multiple && (
          <>
            <button onClick={() => go(current - 1)} aria-label="Previous image" className={`${arrow} left-3`}>
              ‹
            </button>
            <button onClick={() => go(current + 1)} aria-label="Next image" className={`${arrow} right-3`}>
              ›
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-0.5 text-xs text-white">
              {current + 1} / {list.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {multiple && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {list.map((src, i) => (
            <button
              key={src}
              onClick={() => go(i)}
              aria-label={`Show image ${i + 1}`}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white transition ${
                i === current ? "border-hp" : "border-slate-200 opacity-70 hover:opacity-100"
              }`}
            >
              <img src={src} alt="" onError={onError} className="h-full w-full object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}