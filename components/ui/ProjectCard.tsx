"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { FiArrowUpRight, FiPlay } from "react-icons/fi";
import VideoDialog from "@/components/ui/VideoDialog";
import { CATEGORIES, type Project, type ProjectShape } from "@/lib/projects";
import { useVideoPreview } from "@/hooks/useVideoPreview";

const SHAPES: Record<ProjectShape, string> = {
  portrait: "aspect-[4/5]",
  square: "aspect-square",
  landscape: "aspect-[4/3]",
  wide: "aspect-video",
  tall: "aspect-[9/16]",
};

// Stand-in artwork until the real poster arrives
function PlaceholderArt({ index }: { index: number }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:48px_48px]"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-[15%] aspect-square w-[70%] rounded-full bg-volt/15 blur-3xl"
        style={{ left: `${10 + ((index * 27) % 50)}%` }}
      />
      <span
        aria-hidden="true"
        className="absolute right-6 top-4 text-[clamp(4rem,9vw,7rem)] font-semibold leading-none text-white/[0.05]"
      >
        {String(index + 1).padStart(2, "0")}
      </span>
    </>
  );
}

export default function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);

  const [posterSrc, setPosterSrc] = useState(project.poster);
  const [videoOpen, setVideoOpen] = useState(false);

  const category = CATEGORIES.find((item) => item.id === project.category);
  const isVideo = project.media === "video";
  const isYouTube = Boolean(project.youtubeId);

  useVideoPreview(frameRef, videoRef, Boolean(project.preview));

  // A "View" or "Play" bubble follows the cursor over the image (mouse only)
  useEffect(() => {
    const frame = frameRef.current;
    const bubble = bubbleRef.current;
    if (!frame || !bubble) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    if (reduce || !finePointer) return;

    gsap.set(bubble, { autoAlpha: 1, xPercent: -50, yPercent: -50, scale: 0 });
    const moveX = gsap.quickTo(bubble, "x", {
      duration: 0.5,
      ease: "power3.out",
    });
    const moveY = gsap.quickTo(bubble, "y", {
      duration: 0.5,
      ease: "power3.out",
    });

    const onEnter = (e: PointerEvent) => {
      const rect = frame.getBoundingClientRect();
      gsap.set(bubble, { x: e.clientX - rect.left, y: e.clientY - rect.top });
      gsap.to(bubble, {
        scale: 1,
        duration: 0.45,
        ease: "back.out(2)",
        overwrite: "auto",
      });
    };
    const onMove = (e: PointerEvent) => {
      const rect = frame.getBoundingClientRect();
      moveX(e.clientX - rect.left);
      moveY(e.clientY - rect.top);
    };
    const onLeave = () => {
      gsap.to(bubble, {
        scale: 0,
        duration: 0.3,
        ease: "power2.in",
        overwrite: "auto",
      });
    };

    frame.addEventListener("pointerenter", onEnter);
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerleave", onLeave);

    return () => {
      frame.removeEventListener("pointerenter", onEnter);
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(bubble);
    };
  }, []);

  return (
    <li
      data-flip-id={project.slug}
      data-card
      data-category={project.category}
      className="mb-8 break-inside-avoid opacity-0 sm:mb-10"
    >
      <article className="group relative isolate rounded-[1.75rem] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-volt">
        {/* The image: only a small tag and a play badge sit on top of it */}
        <div
          ref={frameRef}
          className={`relative overflow-hidden rounded-[1.75rem] bg-graphite ${SHAPES[project.shape]}`}
        >
          {/* Media: slow parallax on the outer layer, hover zoom on the inner one */}
          <div data-media className="absolute inset-x-0 -inset-y-[8%]">
            <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
              {posterSrc ? (
                <Image
                  src={posterSrc}
                  alt=""
                  fill
                  unoptimized={posterSrc.startsWith("http")}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                  onLoad={(event) => {
                    // YouTube answers a missing HD thumbnail with a tiny grey image
                    const image = event.currentTarget;
                    if (
                      image.naturalWidth <= 120 &&
                      project.posterFallback &&
                      posterSrc !== project.posterFallback
                    ) {
                      setPosterSrc(project.posterFallback);
                    }
                  }}
                  onError={() => {
                    if (
                      project.posterFallback &&
                      posterSrc !== project.posterFallback
                    ) {
                      setPosterSrc(project.posterFallback);
                    }
                  }}
                />
              ) : (
                <PlaceholderArt index={index} />
              )}

              {project.preview && (
                <video
                  ref={videoRef}
                  src={project.preview}
                  poster={project.poster}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-hidden="true"
                  className="absolute inset-0 size-full object-cover"
                />
              )}
            </div>
          </div>

          {/* A soft shade at the top keeps the tag readable on any thumbnail */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.5),transparent_32%)]"
          />

          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3 sm:p-4">
            <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-white backdrop-blur-md sm:text-[11px]">
              {category?.label}
            </span>
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full border border-white/25 bg-black/35 text-sm text-white backdrop-blur-md transition-colors duration-300 group-hover:border-volt group-hover:bg-volt group-hover:text-ink sm:size-10 sm:text-base"
            >
              {isVideo ? (
                <FiPlay className="ml-0.5 fill-current" />
              ) : (
                <FiArrowUpRight />
              )}
            </span>
          </div>

          <span
            ref={bubbleRef}
            aria-hidden="true"
            className="pointer-events-none invisible absolute left-0 top-0 z-20 grid size-24 place-items-center rounded-full bg-volt text-sm font-semibold text-ink"
          >
            {isYouTube ? "Play" : "View"}
          </span>
        </div>

        {/* The caption sits below the image, so it never fights the thumbnail */}
        <div className="px-1 pt-4 sm:pt-5">
          <h3 className="text-lg font-semibold leading-snug tracking-tight transition-colors duration-300 group-hover:text-volt sm:text-xl">
            {project.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/65">
            {project.description}
          </p>
        </div>

        {/* The whole card is one control: a video opens the player, other work opens its page */}
        {isYouTube ? (
          <button
            type="button"
            onClick={() => setVideoOpen(true)}
            aria-haspopup="dialog"
            aria-label={`Play ${project.title}`}
            className="absolute inset-0 z-10 cursor-pointer rounded-[1.75rem] focus-visible:outline-none"
          />
        ) : (
          <Link
            href={`/projects/${project.slug}`}
            aria-label={project.title}
            className="absolute inset-0 z-10 rounded-[1.75rem] focus-visible:outline-none"
          />
        )}
      </article>

      {isYouTube && (
        <VideoDialog
          project={project}
          open={videoOpen}
          onClose={() => setVideoOpen(false)}
        />
      )}
    </li>
  );
}
