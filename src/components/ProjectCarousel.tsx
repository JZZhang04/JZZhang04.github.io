import { useEffect, useRef, useState, type PointerEvent, type WheelEvent } from "react";
import "./ProjectCarousel.css";

export type Project = {
  title: string;
  description: string;
  stack: string[];
  image: string;
  live?: string;
  github?: string;
  linksUnavailable?: boolean;
  eyebrow: string;
};

function ProjectContent({ project, active }: { project: Project; active: boolean }) {
  return (
    <div inert={!active} className="relative flex h-full flex-col p-4 sm:p-6">
      <div className="min-h-0 flex-1 overflow-hidden rounded-[1.4rem] border border-white/10 bg-[#120F17]">
        <img
          draggable={false}
          src={project.image}
          alt={project.title}
          className="h-full w-full object-cover object-top transition duration-700 hover:scale-[1.04]"
        />
      </div>

      <div className="mt-4 text-[10px] uppercase tracking-[0.25em] text-[#AAB4C4]/75 sm:mt-5 sm:tracking-[0.3em]">{project.eyebrow}</div>
      <h3 className="mt-2 text-xl font-semibold leading-tight text-[#F3F6FB] sm:mt-3 sm:text-2xl">{project.title}</h3>
      <p className="mt-3 text-sm leading-6 text-[#AAB4C4] sm:mt-4 sm:leading-7">{project.description}</p>

      <div className="mt-4 flex flex-wrap gap-2 sm:mt-5">
        {project.stack.map((item) => (
          <span
            key={item}
            className="rounded-full border border-white/10 bg-white/[0.06] px-2 py-1 text-[11px] uppercase tracking-[0.1em] text-[#AAB4C4] sm:px-3 sm:tracking-[0.2em]"
          >
            {item}
          </span>
        ))}
      </div>

      <div className="mt-auto flex gap-3 pt-4 sm:pt-6">
        {project.linksUnavailable ? (
          <span className="inline-flex cursor-not-allowed items-center rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#6F7A8A]">
            Coming Soon
          </span>
        ) : null}
        {!project.linksUnavailable && project.live ? (
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-full bg-[#F3F6FB] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0C1220] transition duration-300 hover:-translate-y-0.5"
          >
            Live
          </a>
        ) : null}
        {!project.linksUnavailable && project.github ? (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F3F6FB] transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.1]"
          >
            GitHub
          </a>
        ) : null}
      </div>
    </div>
  );
}

type Drag = {
  id: number;
  startX: number;
  startPosition: number;
  stepWidth: number;
};

export default function ProjectCarousel({ projects }: { projects: Project[] }) {
  const count = projects.length;
  const step = 360 / count;
  // Apothem of the polygon formed by the cards and the spaces between them.
  const radius = `calc((var(--card-width) + var(--card-gap)) / ${2 * Math.tan(Math.PI / count)})`;
  const ring = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const moved = useRef(false);
  const frame = useRef(0);
  const wheelEnd = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  // Position is measured in card steps. Only the selected index wraps.
  const position = useRef(0);
  const wrap = (index: number) => ((index % count) + count) % count;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function rotate(next: number) {
    position.current = next;
    ring.current?.style.setProperty("--rotation", `${-next * step}deg`);
  }

  function snapTo(index: number) {
    cancelAnimationFrame(frame.current);
    const start = position.current;
    const target = index + Math.round((start - index) / count) * count;
    setActiveIndex(wrap(target));

    if (start === target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rotate(target);
      return;
    }

    let started: number | undefined;
    const duration = 320 + 100 * Math.abs(target - start);
    function tick(now: number) {
      started ??= now;
      const t = Math.min(1, (now - started) / duration);
      rotate(target + (start - target) * (1 - t) ** 3);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || !ring.current) return;
    moved.current = false;
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      startPosition: position.current,
      stepWidth: ring.current.offsetWidth * 0.8,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const delta = (pointer.startX - event.clientX) / pointer.stepWidth;
    if (!moved.current) {
      if (Math.abs(pointer.startX - event.clientX) < 5) return;
      cancelAnimationFrame(frame.current);
      pointer.startPosition = position.current;
      moved.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    rotate(pointer.startPosition + delta);
    setActiveIndex(wrap(Math.round(position.current)));
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    drag.current = null;
    if (!moved.current) return;
    const distance = position.current - pointer.startPosition;
    // A short deliberate swipe can advance a card without crossing its midpoint.
    const advance = Math.abs(distance) > 0.22 && Math.abs(distance) < 0.5;
    snapTo(advance ? Math.round(pointer.startPosition) + Math.sign(distance) : Math.round(position.current));
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    const delta = event.shiftKey ? event.deltaY || event.deltaX : event.deltaX;
    if (!delta || (!event.shiftKey && Math.abs(delta) <= Math.abs(event.deltaY))) return;
    const newGesture = event.timeStamp > wheelEnd.current;
    wheelEnd.current = event.timeStamp + 140;
    if (newGesture && !drag.current) snapTo(activeIndex + Math.sign(delta));
  }

  return (
    <div
      className="js-reveal section-fade coverflow-shell rounded-[2rem] border border-white/10 bg-[#120F17] py-8"
      role="region"
      aria-roledescription="carousel"
      aria-label="Selected projects"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        if (event.target instanceof HTMLAnchorElement) {
          event.currentTarget.querySelector<HTMLButtonElement>(".project-dot[aria-current=true]")?.focus({ preventScroll: true });
        }
        snapTo(activeIndex + (event.key === "ArrowLeft" ? -1 : 1));
      }}
    >
      <div
        className="project-stage"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={(event) => {
          if (event.target === event.currentTarget) endDrag(event);
        }}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) endDrag(event);
        }}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (moved.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onWheel={handleWheel}
      >
        <div
          className="project-ring"
          ref={ring}
          style={{ "--radius": radius } as React.CSSProperties}
        >
          {projects.map((project, index) => (
            <article
              key={project.title}
              data-card
              aria-hidden={index !== activeIndex}
              className="project-shell overflow-hidden rounded-[2rem]"
              style={{ transform: `rotateY(${index * step}deg) translateZ(var(--radius))` }}
              onClick={() => snapTo(index)}
            >
              <ProjectContent project={project} active={index === activeIndex} />
            </article>
          ))}
        </div>
      </div>

      <div className="project-controls">
        <button type="button" aria-label="Previous project" onClick={() => snapTo(activeIndex - 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
        </button>
        {projects.map((project, index) => (
          <button
            key={project.title}
            type="button"
            className="project-dot"
            onClick={() => snapTo(index)}
            aria-label={`Focus ${project.title}`}
            aria-current={index === activeIndex}
          />
        ))}
        <button type="button" aria-label="Next project" onClick={() => snapTo(activeIndex + 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </button>
        <span className="sr-only" aria-live="polite">{projects[activeIndex].title}</span>
      </div>
    </div>
  );
}
