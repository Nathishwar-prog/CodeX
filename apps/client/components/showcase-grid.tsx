/**
 * Showcase grid component for displaying feature highlights.
 * Features:
 * - Image grid layout
 * - Feature descriptions
 * - Icon integration
 *
 * By Dulapah Vibulsanti (https://dulapahv.dev)
 */

import {
  CodeIcon,
  GitPullRequestIcon,
  LayoutIcon,
  NotebookIcon,
  TerminalWindowIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react/ssr";
import Image from "next/image";
import type { ReactNode } from "react";

interface ShowcaseImage {
  alt: string;
  description: string;
  icon: ReactNode;
  src: string;
  title: string;
}

const showcaseImages: ShowcaseImage[] = [
  {
    alt: "Five people editing the same file, each with a named cursor and selection",
    description:
      "Code together with live cursors, selections, and follow mode, so you always see who is where",
    icon: <CodeIcon className="size-4" />,
    src: "/images/showcase/collaborate.png",
    title: "Real-time Collaboration",
  },
  {
    alt: "Shared terminal showing a failed run by Priya and a successful run by Mia",
    description:
      "Run code in over 80 languages and see each result, who ran it, and how long it took",
    icon: <TerminalWindowIcon className="size-4" />,
    src: "/images/showcase/terminal.png",
    title: "Shared Terminal",
  },
  {
    alt: "Landing page code beside its live preview",
    description:
      "Preview HTML as you type, with Tailwind CSS, Alpine.js, GSAP, Chart.js, and more loaded on demand",
    icon: <LayoutIcon className="size-4" />,
    src: "/images/showcase/live-preview.png",
    title: "Live Preview",
  },
  {
    alt: "Saving a file to a repository with a commit message",
    description:
      "Open and save files in your GitHub, GitLab, Bitbucket, and Codeberg repositories",
    icon: <GitPullRequestIcon className="size-4" />,
    src: "/images/showcase/github.png",
    title: "Git Integration",
  },
  {
    alt: "Shared notepad with formatting toolbar, date, callout, checklist, and poll",
    description:
      "Plan together in rich text with tables, polls, equations, drawings, and markdown",
    icon: <NotebookIcon className="size-4" />,
    src: "/images/showcase/notepad.png",
    title: "Shared Notepad",
  },
  {
    alt: "Video call with six participants and call controls",
    description:
      "Talk face to face with built-in video, voice, and screen sharing",
    icon: <VideoCameraIcon className="size-4" />,
    src: "/images/showcase/video.png",
    title: "Video & Voice",
  },
];

const ShowcaseCard = ({ image }: { image: ShowcaseImage }) => (
  <div className="border-border bg-card overflow-hidden rounded-lg border">
    <div className="relative aspect-video w-full">
      <Image
        alt={image.alt}
        className="object-cover transition-transform duration-300"
        fill
        loading="lazy"
        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
        src={image.src}
      />
    </div>
    <div className="min-h-28 p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="bg-muted text-foreground rounded-md p-2">
          {image.icon}
        </span>
        <h3 className="text-foreground text-base font-semibold tracking-tight">
          {image.title}
        </h3>
      </div>
      <span className="bg-muted text-muted-foreground mb-2 inline-block rounded px-2 py-1 text-xs">
        {(
          {
            "Git Integration": "4 Git providers",
            "Real-time Collaboration": "CRDT Sync",
            "Shared Terminal": "Shared run results",
          } as Record<string, string>
        )[image.title] ?? "Shared workspace"}
      </span>
      <p className="text-muted-foreground text-sm">{image.description}</p>
    </div>
  </div>
);

const ShowcaseGrid = () => (
  <div className="grid gap-4 sm:grid-cols-2">
    {showcaseImages.map((image) => (
      <ShowcaseCard image={image} key={image.title} />
    ))}
  </div>
);

export { ShowcaseGrid };
