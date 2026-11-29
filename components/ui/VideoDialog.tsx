"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import type { Project } from "@/lib/projects";

type Props = {
  project: Project;
  open: boolean;
  onClose: () => void;
};

export default function VideoDialog({ project, open, onClose }: Props) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  // Open: show the dialog and animate it in
  useEffect(() => {
    const dialog = dialogRef.current;
    const inner = innerRef.current;
    if (!open || !dialog || !inner || dialog.open) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    dialog.showModal();
    document.body.style.overflow = "hidden";

    gsap.fromTo(
      inner,
      { y: 40, scale: 0.95, autoAlpha: 0 },
      {
        y: 0,
        scale: 1,
        autoAlpha: 1,
        duration: reduce ? 0 : 0.6,
        ease: "expo.out",
      },
    );
  }, [open]);

  // Close: animate out, then close the dialog (which also removes the player)
  const close = () => {
    const dialog = dialogRef.current;
    const inner = innerRef.current;
    if (!dialog || !inner || !dialog.open) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    gsap.to(inner, {
      y: 30,
      scale: 0.97,
      autoAlpha: 0,
      duration: reduce ? 0 : 0.35,
      ease: "power2.in",
      onComplete: () => dialog.close(),
    });
  };

  if (!project.youtubeId) return null;

  const vertical = Boolean(project.vertical);
  const watchUrl = vertical
    ? `https://www.youtube.com/shorts/${project.youtubeId}`
    : `https://youtu.be/${project.youtubeId}`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={() => {
        document.body.style.overflow = "";
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
      className="m-auto w-[min(94vw,72rem)] max-w-none overflow-visible border-0 bg-transparent p-0 text-white backdrop:bg-black/90 backdrop:backdrop-blur-sm"
    >
      <div
        ref={innerRef}
        className="relative max-h-[92svh] overflow-y-auto opacity-0"
      >
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={close}
            aria-label="Close video"
            className="grid size-11 place-items-center rounded-full bg-volt text-xl text-ink transition-transform duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-volt"
          >
            <FiX aria-hidden="true" />
          </button>
        </div>

        {/* A vertical video gets a vertical player, sized to fit the screen height */}
        <div
          className={`relative overflow-hidden rounded-2xl bg-ink ring-1 ring-white/10 ${
            vertical
              ? "mx-auto aspect-[9/16] w-[min(100%,calc(min(68svh,38rem)*9/16))]"
              : "aspect-video"
          }`}
        >
          {/* The player only exists while the dialog is open, so nothing loads from YouTube until a click */}
          {open && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${project.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
              title={project.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 size-full"
            />
          )}
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id={titleId}
              className="text-xl font-semibold tracking-tight sm:text-2xl"
            >
              {project.title}
            </h2>
            {project.role && (
              <p className="mt-1 text-sm font-medium text-volt">
                Role: {project.role}
              </p>
            )}
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
              {project.description}
            </p>
          </div>

          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white transition-colors duration-300 hover:border-volt hover:text-volt focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-volt"
          >
            Watch on YouTube
            <FiArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </dialog>
  );
}
