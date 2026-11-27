import { useEffect, useRef } from "react";
import useReducedMotion from "../hooks/useReducedMotion";

// Lightweight "city network" of wandering nodes. Canvas only, ~60 nodes.
// Each node random-walks: its heading turns a little every frame and its speed
// drifts, so paths curve unpredictably. Nodes wrap at the edges and ease away
// from the cursor. Pauses when the tab is hidden; static with reduced motion.
export default function NetworkBackground() {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, frame = 0, nodes = [];
    const mouse = { x: -9999, y: -9999 };
    const LINK = 140;
    const MARGIN = 20; // wrap slightly off-screen so nodes don't pop
    const MIN_SPEED = 0.15, MAX_SPEED = 0.7;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const count = Math.min(coarse ? 34 : 70, Math.round((width * height) / (coarse ? 16000 : 22000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        angle: Math.random() * Math.PI * 2,
        speed: MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED),
        turn: (Math.random() - 0.5) * 0.02, // each node has its own steering tendency
        hot: Math.random() < 0.08,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(111, 214, 255, ${0.12 * (1 - d / LINK)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 180) {
          ctx.strokeStyle = `rgba(252, 238, 10, ${0.35 * (1 - md / 180)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = a.hot ? "rgba(252, 238, 10, 0.85)" : "rgba(111, 214, 255, 0.55)";
        ctx.fillRect(a.x - 1.5, a.y - 1.5, 3, 3);
      }
    }

    function step() {
      for (const n of nodes) {
        // Random walk: jitter the heading, slowly change steering and speed.
        n.turn += (Math.random() - 0.5) * 0.004;
        n.turn = Math.max(-0.03, Math.min(0.03, n.turn));
        n.angle += n.turn + (Math.random() - 0.5) * 0.12;
        n.speed += (Math.random() - 0.5) * 0.03;
        n.speed = Math.max(MIN_SPEED, Math.min(MAX_SPEED, n.speed));

        let vx = Math.cos(n.angle) * n.speed;
        let vy = Math.sin(n.angle) * n.speed;

        // Ease away from the cursor.
        const dx = n.x - mouse.x, dy = n.y - mouse.y;
        const md = Math.hypot(dx, dy);
        if (md < 120 && md > 0.01) {
          const push = (1 - md / 120) * 1.2;
          vx += (dx / md) * push;
          vy += (dy / md) * push;
        }

        n.x += vx; n.y += vy;
        if (n.x < -MARGIN) n.x = width + MARGIN; else if (n.x > width + MARGIN) n.x = -MARGIN;
        if (n.y < -MARGIN) n.y = height + MARGIN; else if (n.y > height + MARGIN) n.y = -MARGIN;
      }
      draw();
      frame = requestAnimationFrame(step);
    }

    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; if (reduced) draw(); };
    const onLeave = () => { mouse.x = mouse.y = -9999; };
    const onUp = (e) => { if (e.pointerType !== "mouse") onLeave(); }; // touch: forget the finger when lifted
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduced) frame = requestAnimationFrame(step);
    };

    resize();
    if (reduced) draw(); else frame = requestAnimationFrame(step);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced]);

  return <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />;
}
