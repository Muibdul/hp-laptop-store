import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";

/* ---------- Textures drawn with a 2D canvas (no image files needed) ---------- */

function makeScreenTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  const g = ctx.createLinearGradient(0, 0, 1024, 640);
  g.addColorStop(0, "#0b1220");
  g.addColorStop(0.55, "#0278ab");
  g.addColorStop(1, "#0096d6");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 640);

  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.arc(800, 150, 230, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 76px Inter, system-ui, sans-serif";
  ctx.fillText("HP Laptop Store", 80, 330);
  ctx.font = "400 34px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText("Power for work, school and play", 80, 395);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function makeKeyboardTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 400;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0d1522";
  ctx.fillRect(0, 0, 1024, 400);
  ctx.fillStyle = "#1e2a3d";

  const rows = 5;
  const cols = 14;
  const pad = 12;
  const kw = (1024 - pad * (cols + 1)) / cols;
  const kh = (400 - pad * (rows + 1)) / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.beginPath();
      ctx.roundRect(pad + col * (kw + pad), pad + r * (kh + pad), kw, kh, 8);
      ctx.fill();
    }
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ---------- The 3D laptop ---------- */

function Laptop({ progress }) {
  const group = useRef();
  const lid = useRef();
  const smooth = useRef(0);
 const screenTex = useMemo(() => makeScreenTexture(), []);
const keysTex = useMemo(() => makeKeyboardTexture(), []);

  useFrame((state, delta) => {
    // Ease toward the real scroll value so motion feels smooth, not jittery
    smooth.current = THREE.MathUtils.damp(smooth.current, progress.get(), 5, delta);
    const p = smooth.current;

    const open = THREE.MathUtils.smoothstep(p, 0.05, 0.55);
    const push = THREE.MathUtils.smoothstep(p, 0.5, 1);

    // Lid: flat on the keyboard (90deg) -> slightly leaning back
    lid.current.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, -0.25, open);

    // Whole laptop turns to face you, then drifts slightly
    group.current.rotation.y = THREE.MathUtils.lerp(0.9, 0, open) - push * 0.4;

    // Shrink a little on narrow (phone) screens so it never gets cropped
    const aspect = state.size.width / state.size.height;
    group.current.scale.setScalar(Math.max(0.5, Math.min(1, aspect / 1.3)));

    // Camera starts high and far, then pushes toward the screen
    const cam = state.camera;
    cam.position.set(0, THREE.MathUtils.lerp(3.0, 1.5, p), THREE.MathUtils.lerp(7.2, 4.7, push));
    cam.lookAt(0, THREE.MathUtils.lerp(0.3, 1.0, open), 0);
  });

  const metal = <meshStandardMaterial color="#c9ced6" metalness={0.85} roughness={0.32} />;

  return (
    <group ref={group} position={[0, -0.3, 0]}>
      {/* Base */}
      <RoundedBox args={[3.2, 0.14, 2.2]} radius={0.05} smoothness={4} position={[0, 0.07, 0]}>
        {metal}
      </RoundedBox>

      {/* Keyboard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1415, -0.35]}>
        <planeGeometry args={[2.7, 1.05]} />
        <meshStandardMaterial map={keysTex} roughness={0.6} />
      </mesh>

      {/* Trackpad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1415, 0.62]}>
        <planeGeometry args={[1.1, 0.62]} />
        <meshStandardMaterial color="#aeb5bf" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Lid, pivoting on the back edge of the base */}
      <group ref={lid} position={[0, 0.14, -1.1]} rotation={[Math.PI / 2, 0, 0]}>
        <RoundedBox args={[3.2, 2.1, 0.06]} radius={0.03} smoothness={4} position={[0, 1.05, -0.03]}>
          {metal}
        </RoundedBox>
        <mesh position={[0, 1.05, 0.002]}>
          <planeGeometry args={[3.0, 1.9]} />
          <meshBasicMaterial map={screenTex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- Text that fades in and out as you scroll ---------- */

function Step({ progress, range, children }) {
  const opacity = useTransform(progress, range, [0, 1, 1, 0]);
  const y = useTransform(progress, range, [30, 0, 0, -30]);
  return (
    <motion.div
      style={{ opacity, y }}
      className="pointer-events-none absolute inset-x-0 bottom-8 px-6 md:inset-y-0 md:right-auto md:flex md:w-[45%] md:flex-col md:justify-center md:px-16"
    >
      {children}
    </motion.div>
  );
}

/* ---------- The scroll scene ---------- */

function ScrollScene() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "200px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section ref={ref} className="relative h-[320vh] bg-ink text-white">
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,rgba(0,150,214,0.28),transparent_65%)]" />

        <Canvas
          dpr={[1, 1.75]}
          camera={{ fov: 38, position: [0, 3, 7.2] }}
          frameloop={inView ? "always" : "never"}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.35} />
          <directionalLight position={[4, 6, 5]} intensity={1.4} />
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={3} position={[0, 5, -5]} scale={[10, 4, 1]} />
            <Lightformer form="rect" intensity={2} position={[-6, 2, 3]} scale={[4, 6, 1]} />
            <Lightformer form="rect" intensity={2} position={[6, 2, 3]} scale={[4, 6, 1]} />
          </Environment>
          <Laptop progress={scrollYProgress} />
          <ContactShadows position={[0, -0.3, 0]} opacity={0.5} scale={10} blur={2.6} far={4} />
        </Canvas>

        <Step progress={scrollYProgress} range={[0, 0.01, 0.18, 0.3]}>
          <p className="text-sm font-semibold uppercase tracking-widest text-hp">Built different</p>
          <h2 className="mt-2 text-3xl font-extrabold md:text-5xl">Power that fits in your bag.</h2>
        </Step>

        <Step progress={scrollYProgress} range={[0.3, 0.4, 0.58, 0.7]}>
          <p className="text-sm font-semibold uppercase tracking-widest text-hp">Open it up</p>
          <h2 className="mt-2 text-3xl font-extrabold md:text-5xl">Feel the difference.</h2>
          <p className="mt-3 max-w-md text-slate-300">
            Sharp displays, fast SSD storage and all-day battery life across the whole range.
          </p>
        </Step>

        <Step progress={scrollYProgress} range={[0.72, 0.82, 0.99, 1]}>
          <p className="text-sm font-semibold uppercase tracking-widest text-hp">Your next laptop</p>
          <h2 className="mt-2 text-3xl font-extrabold md:text-5xl">Made for your hustle.</h2>
          <Link
            to="/products"
            className="pointer-events-auto mt-5 inline-block w-fit rounded-full bg-hp px-7 py-3 font-semibold shadow-lg shadow-hp/30 transition hover:scale-105 hover:bg-hp-dark"
          >
            Shop laptops
          </Link>
        </Step>
      </div>
    </section>
  );
}

/* ---------- Simple version for people who prefer reduced motion ---------- */

function StaticBanner() {
  return (
    <section className="bg-ink px-6 py-20 text-center text-white">
      <h2 className="text-3xl font-extrabold md:text-5xl">Made for your hustle.</h2>
      <p className="mx-auto mt-3 max-w-md text-slate-300">
        Sharp displays, fast SSD storage and all-day battery life across the whole range.
      </p>
      <Link
        to="/products"
        className="mt-6 inline-block rounded-full bg-hp px-7 py-3 font-semibold hover:bg-hp-dark"
      >
        Shop laptops
      </Link>
    </section>
  );
}

export default function ScrollLaptop() {
  const reduce = useReducedMotion();
  return reduce ? <StaticBanner /> : <ScrollScene />;
}