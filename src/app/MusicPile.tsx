"use client";

import { useEffect, useRef } from "react";

// The things that fall into the hero. `size` is in pixels.
const items = [
    { emoji: "🎸", size: 150 },
    { emoji: "🎧", size: 125 },
    { emoji: "🎤", size: 100 },
    { emoji: "🥁", size: 125 },
    { emoji: "🎹", size: 138 },
    { emoji: "🎷", size: 125 },
    { emoji: "🎺", size: 112 },
    { emoji: "🎻", size: 138 },
    { emoji: "📻", size: 125 },
    { emoji: "💿", size: 100 },
    { emoji: "📀", size: 88 },
    { emoji: "📼", size: 100 },
    { emoji: "🎵", size: 75 },
    { emoji: "🎶", size: 88 },
    { emoji: "🪕", size: 125 },
    { emoji: "🔊", size: 88 },
    { emoji: "🎼", size: 88 },
    { emoji: "🎙️", size: 100 },
];

const GRAVITY = 2200; // px per second²
const BOUNCE = 0.35; // 0 = no bounce, 1 = bounces forever
const STEP = 1 / 120; // physics runs 120 times a second

type Body = {
    el: HTMLElement;
    x: number; // center
    y: number;
    vx: number; // speed in px per second
    vy: number;
    r: number; // radius used for collisions
    angle: number;
};

type Disc = { x: number; y: number; r: number };

/** Where the giant record sits: centered, mostly below the bottom edge, so its top is a gentle hill. */
function recordFor(width: number, height: number): Disc {
    const r = Math.min(width * 0.5, 720);
    return { x: width / 2, y: height + r * 0.65, r };
}

export function MusicPile() {
    const boxRef = useRef<HTMLDivElement>(null);
    const recordRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const box = boxRef.current!;
        const recordEl = recordRef.current!;
        let width = box.clientWidth;
        let height = box.clientHeight;
        let record = recordFor(width, height);
        let recordAngle = 0;

        // Smaller instruments on small screens, so they don't bury the text
        const scale = Math.min(1, Math.max(0.45, width / 1440));

        // Start every item above the top edge, one after another, so they rain down.
        const bodies: Body[] = Array.from(box.querySelectorAll<HTMLElement>("[data-body]")).map((el, i) => {
            const size = items[i].size * scale;
            el.style.width = `${size}px`;
            el.style.height = `${size}px`;
            el.style.fontSize = `${size * 0.85}px`;
            return {
                el,
                r: size * 0.42,
                x: size / 2 + Math.random() * (width - size),
                y: -size - i * 120 * scale,
                vx: (Math.random() - 0.5) * 200,
                vy: 0,
                angle: (Math.random() - 0.5) * 1.5,
            };
        });

        // ── Dragging and throwing ──
        let drag: { body: Body; x: number; y: number; vx: number; vy: number; time: number } | null = null;

        function localPoint(e: PointerEvent) {
            const rect = box.getBoundingClientRect();
            return { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }

        function onPointerDown(e: PointerEvent) {
            const p = localPoint(e);
            const el = (e.target as HTMLElement).closest<HTMLElement>("[data-body]");
            if (el) {
                const body = bodies[Number(el.dataset.body)];
                drag = { body, x: p.x, y: p.y, vx: 0, vy: 0, time: e.timeStamp };
                box.setPointerCapture(e.pointerId);
                return;
            }
            // Clicked empty space: push nearby items away, like a bass drop
            for (const b of bodies) {
                const dx = b.x - p.x;
                const dy = b.y - p.y;
                const dist = Math.hypot(dx, dy) || 1;
                if (dist < 320) {
                    const power = (1 - dist / 320) * 1600;
                    b.vx += (dx / dist) * power;
                    b.vy += (dy / dist) * power - 500;
                }
            }
        }

        function onPointerMove(e: PointerEvent) {
            if (!drag) return;
            const p = localPoint(e);
            const seconds = Math.max((e.timeStamp - drag.time) / 1000, 0.001);
            // Smooth the pointer speed, so a throw keeps the hand's speed
            drag.vx = drag.vx * 0.6 + ((p.x - drag.x) / seconds) * 0.4;
            drag.vy = drag.vy * 0.6 + ((p.y - drag.y) / seconds) * 0.4;
            drag.x = p.x;
            drag.y = p.y;
            drag.time = e.timeStamp;
        }

        function onPointerUp() {
            if (!drag) return;
            drag.body.vx = clamp(drag.vx, 3000);
            drag.body.vy = clamp(drag.vy, 3000);
            drag = null;
        }

        box.addEventListener("pointerdown", onPointerDown);
        box.addEventListener("pointermove", onPointerMove);
        box.addEventListener("pointerup", onPointerUp);
        box.addEventListener("pointercancel", onPointerUp);

        // ── Physics ──
        function step(dt: number) {
            for (const b of bodies) {
                if (drag?.body === b) {
                    b.x = drag.x;
                    b.y = drag.y;
                    b.vx = drag.vx;
                    b.vy = drag.vy;
                    continue;
                }
                b.vy += GRAVITY * dt;
                b.vx *= 0.999;
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                b.angle += (b.vx / b.r) * dt * 0.5; // roll as it moves sideways
            }

            // Run collisions a few times so piles stay stable
            for (let pass = 0; pass < 3; pass++) {
                for (let i = 0; i < bodies.length; i++) {
                    for (let j = i + 1; j < bodies.length; j++) {
                        collide(bodies[i], bodies[j]);
                    }
                }
                for (const b of bodies) {
                    hitRecord(b, record);
                    hitWalls(b, width, height);
                }
            }
        }

        function collide(a: Body, b: Body) {
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const minDist = a.r + b.r;
            if (dist === 0 || dist >= minDist) return;

            const nx = dx / dist;
            const ny = dy / dist;
            // Bigger things are heavier. Whatever you're holding can't be pushed.
            const invA = drag?.body === a ? 0 : 1 / (a.r * a.r);
            const invB = drag?.body === b ? 0 : 1 / (b.r * b.r);
            const total = invA + invB;
            if (total === 0) return;

            // Move them apart
            const overlap = minDist - dist;
            a.x -= nx * overlap * (invA / total);
            a.y -= ny * overlap * (invA / total);
            b.x += nx * overlap * (invB / total);
            b.y += ny * overlap * (invB / total);

            // Bounce them off each other
            const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (closing >= 0) return;
            const impulse = (-(1 + BOUNCE) * closing) / total;
            a.vx -= impulse * invA * nx;
            a.vy -= impulse * invA * ny;
            b.vx += impulse * invB * nx;
            b.vy += impulse * invB * ny;

            // Friction: stop them sliding over each other, so piles hold together
            const tx = -ny;
            const ty = nx;
            const sliding = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty;
            const grip = (sliding * 0.2) / total;
            a.vx += grip * invA * tx;
            a.vy += grip * invA * ty;
            b.vx -= grip * invB * tx;
            b.vy -= grip * invB * ty;
        }

        function hitRecord(b: Body, rec: Disc) {
            if (drag?.body === b) return;
            const dx = b.x - rec.x;
            const dy = b.y - rec.y;
            const dist = Math.hypot(dx, dy);
            const minDist = rec.r + b.r;
            if (dist >= minDist) return;

            const nx = dx / dist;
            const ny = dy / dist;
            b.x = rec.x + nx * minDist;
            b.y = rec.y + ny * minDist;

            const speedIn = b.vx * nx + b.vy * ny;
            if (speedIn < 0) {
                b.vx -= (1 + BOUNCE) * speedIn * nx;
                b.vy -= (1 + BOUNCE) * speedIn * ny;
            }

            // Grip on the vinyl: take away most of the sliding along the surface
            const tx = -ny;
            const ty = nx;
            const sliding = b.vx * tx + b.vy * ty;
            b.vx -= sliding * tx * 0.3;
            b.vy -= sliding * ty * 0.3;
        }

        function hitWalls(b: Body, w: number, h: number) {
            if (drag?.body === b) return;
            if (b.x < b.r) {
                b.x = b.r;
                b.vx = Math.abs(b.vx) * BOUNCE;
            }
            if (b.x > w - b.r) {
                b.x = w - b.r;
                b.vx = -Math.abs(b.vx) * BOUNCE;
            }
            if (b.y > h - b.r) {
                b.y = h - b.r;
                b.vy = -Math.abs(b.vy) * BOUNCE;
                b.vx *= 0.96; // floor friction
            }
        }

        // ── Drawing ──
        function placeRecord() {
            recordEl.style.width = `${record.r * 2}px`;
            recordEl.style.height = `${record.r * 2}px`;
            recordEl.style.left = `${record.x - record.r}px`;
            recordEl.style.top = `${record.y - record.r}px`;
        }

        function draw() {
            for (const b of bodies) {
                const size = b.r / 0.42;
                b.el.style.transform = `translate3d(${b.x - size / 2}px, ${b.y - size / 2}px, 0) rotate(${b.angle}rad)`;
            }
            recordEl.style.transform = `rotate(${recordAngle}rad)`;
        }

        const resize = new ResizeObserver(() => {
            width = box.clientWidth;
            height = box.clientHeight;
            record = recordFor(width, height);
            placeRecord();
        });
        resize.observe(box);
        placeRecord();

        // With "reduce motion" on, skip the falling and show the pile already settled
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduceMotion) {
            for (let i = 0; i < 1200; i++) step(STEP);
        }

        let frame = 0;
        let last = performance.now();
        let leftover = 0;
        function loop(now: number) {
            leftover += Math.min((now - last) / 1000, 0.05); // don't jump after a hidden tab
            last = now;
            while (leftover >= STEP) {
                step(STEP);
                leftover -= STEP;
            }
            if (!reduceMotion) recordAngle += 0.004;
            draw();
            frame = requestAnimationFrame(loop);
        }
        frame = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            box.removeEventListener("pointerdown", onPointerDown);
            box.removeEventListener("pointermove", onPointerMove);
            box.removeEventListener("pointerup", onPointerUp);
            box.removeEventListener("pointercancel", onPointerUp);
        };
    }, []);

    return (
        <div ref={boxRef} className="absolute inset-0 touch-pan-y select-none overflow-hidden">
            {/* The giant record that catches everything */}
            <div
                ref={recordRef}
                aria-hidden
                className="absolute flex items-center justify-center rounded-full border border-background-800 shadow-[0_-20px_80px_-30px_var(--color-primary-300)]"
                style={{
                    background:
                        "repeating-radial-gradient(circle, var(--color-background-900) 0 3px, var(--color-background-950) 3px 7px)",
                }}
            >
                <div className="flex h-1/3 w-1/3 items-center justify-center rounded-full bg-linear-to-br from-primary-300 to-accent-400">
                    <div className="h-[8%] w-[8%] rounded-full bg-background-950" />
                </div>
            </div>

            {items.map((item, i) => (
                <div
                    key={i}
                    data-body={i}
                    aria-hidden
                    className="absolute left-0 top-0 flex cursor-grab touch-none items-center justify-center leading-none active:cursor-grabbing"
                    style={{
                        width: item.size,
                        height: item.size,
                        fontSize: item.size * 0.85,
                        fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
                        transform: "translate3d(-500px, -500px, 0)", // off screen until the first frame
                    }}
                >
                    {item.emoji}
                </div>
            ))}
        </div>
    );
}

function clamp(value: number, limit: number) {
    return Math.max(-limit, Math.min(limit, value));
}
