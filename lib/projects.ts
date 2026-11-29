export type CategoryId =
  | "graphic-design"
  | "branding"
  | "motion-design"
  | "video-editing";

export type Category = { id: CategoryId; label: string; short: string };

export const CATEGORIES: Category[] = [
  { id: "graphic-design", label: "Graphic Design", short: "Graphic Design" },
  {
    id: "branding",
    label: "Branding & Visual Identity",
    short: "Branding & Identity",
  },
  { id: "motion-design", label: "Motion Design", short: "Motion Design" },
  { id: "video-editing", label: "Video Editing", short: "Video Editing" },
];

// portrait 4:5, square 1:1, landscape 4:3, wide 16:9, tall 9:16 (for Shorts and reels)
export type ProjectShape =
  | "portrait"
  | "square"
  | "landscape"
  | "wide"
  | "tall";

export type Project = {
  slug: string;
  title: string;
  category: CategoryId;
  description: string;
  role?: string;
  year?: string;
  media: "image" | "video";
  shape: ProjectShape;
  /** The ID from a YouTube link: youtu.be/<this part> or youtube.com/shorts/<this part> */
  youtubeId?: string;
  /** True for vertical videos (YouTube Shorts): the player opens in 9:16 */
  vertical?: boolean;
  /** A picture for the card, e.g. "/projects/<slug>/poster.jpg" (a file inside /public) */
  poster?: string;
  /** Used if the poster does not exist or fails to load */
  posterFallback?: string;
  /** A short muted loop for self-hosted video, e.g. "/projects/<slug>/preview.mp4" */
  preview?: string;
  featured: boolean;
};

const PLACEHOLDER_DESCRIPTION =
  "A short description of the project, the idea behind it and the result.";

const youtubeThumbnails = (id: string) => ({
  poster: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
  posterFallback: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
});

// The order is arranged so the three columns come out about the same height
export const PROJECTS: Project[] = [
  {
    slug: "smg-media-explainer",
    title: "SMG Media – Explainer Video",
    category: "motion-design",
    description:
      "An engaging explainer video created for SMG Media using motion design and visual storytelling.",
    role: "Motion Design & Video Editing",
    media: "video",
    shape: "wide",
    youtubeId: "2WZ2Wfjbh7s",
    ...youtubeThumbnails("2WZ2Wfjbh7s"),
    featured: true,
  },
  {
    slug: "talking-head-video-edit",
    title: "Talking Head Video Edit",
    category: "video-editing",
    description:
      "A personal editing project focused on pacing, clean cuts, and visual storytelling.",
    role: "Video Editing",
    media: "video",
    shape: "tall",
    vertical: true,
    youtubeId: "aGxaj2k-ORA",
    ...youtubeThumbnails("aGxaj2k-ORA"),
    featured: true,
  },

  // Placeholders: replace each one with real work as it arrives
  {
    slug: "project-01",
    title: "Project Title 01",
    category: "graphic-design",
    description: PLACEHOLDER_DESCRIPTION,
    year: "2026",
    media: "image",
    shape: "portrait",
    featured: true,
  },
  {
    slug: "project-06",
    title: "Project Title 06",
    category: "motion-design",
    description: PLACEHOLDER_DESCRIPTION,
    year: "2026",
    media: "video",
    shape: "portrait",
    featured: true,
  },
  {
    slug: "project-03",
    title: "Project Title 03",
    category: "branding",
    description: PLACEHOLDER_DESCRIPTION,
    year: "2026",
    media: "image",
    shape: "square",
    featured: true,
  },
  {
    slug: "project-04",
    title: "Project Title 04",
    category: "graphic-design",
    description: PLACEHOLDER_DESCRIPTION,
    year: "2026",
    media: "image",
    shape: "square",
    featured: true,
  },
  {
    slug: "project-05",
    title: "Project Title 05",
    category: "video-editing",
    description: PLACEHOLDER_DESCRIPTION,
    year: "2026",
    media: "video",
    shape: "wide",
    featured: true,
  },
];

export const getFeaturedProjects = () =>
  PROJECTS.filter((project) => project.featured);

export const getProjectsByCategory = (category: CategoryId) =>
  PROJECTS.filter((project) => project.category === category);
