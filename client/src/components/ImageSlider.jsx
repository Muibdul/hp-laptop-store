import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";

const FALLBACK = "/placeholder-laptop.svg";

export default function ImageSlider({
  images = [],
  alt = "",
  interval = 2000,
  className = "",
  imgClassName = "",
}) {
  const list = images.length ? images : [FALLBACK];
  const multiple = list.length > 1;

  const ref = useRef(null);
  const inView = useInView(ref);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  // Only runs when there are several images, the slider is on screen,
  // and the visitor hasn't asked for reduced motion
  useEffect(() => {
    if (!multiple || !inView || reduceMotion) return;

    let timer;
    // Small random delay so cards in a grid don't all flip at the same moment
    const start = setTimeout(() => {
      timer = setInterval(() => setIndex((i) => i + 1), interval);
    }, Math.random() * 800);

    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [multiple, inView, reduceMotion, interval]);

  const onError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK;
  };

  // One image: plain static picture, no looping
  if (!multiple) {
    return (
      <div ref={ref} className={`relative h-full w-full ${className}`}>
        <img src={list[0]} alt={alt} loading="lazy" onError={onError} className={`h-full w-full ${imgClassName}`} />
      </div>
    );
  }

  const current = index % list.length;

  return (
    <div ref={ref} className={`relative h-full w-full ${className}`}>
      <AnimatePresence initial={false}>
        <motion.img
          key={list[current]}
          src={list[current]}
          alt={alt}
          onError={onError}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className={`absolute inset-0 h-full w-full ${imgClassName}`}
        />
      </AnimatePresence>

      <div className="pointer-events-none absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
        {list.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === current ? "w-4 bg-hp" : "w-1.5 bg-slate-400/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}