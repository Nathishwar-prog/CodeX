/**
 * Home page component that displays the landing page with:
 * - Room access form
 * - Feature showcase grid
 * - About and latency test buttons
 * - Server status indicator
 *
 * By Dulapah Vibulsanti (https://dulapahv.dev)
 */

import Image from "next/image";
import { Suspense } from "react";

import { AboutButton } from "@/components/about-button";
import { LatencyTestButton } from "@/components/latency-test-button";
import { RoomAccessForm } from "@/components/room-access-form";
import { ShowcaseGrid } from "@/components/showcase-grid";
import { Status } from "@/components/status";

export default async function Page({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const roomId = params.room?.toString() || "";

  return (
    <main className="bg-background text-foreground min-h-screen">
      <header className="border-border bg-card border-b">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-2 font-semibold">
            <Image alt="" height={28} src="/images/codex-logo.svg" width={28} />
            CodeX
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Status />
            <LatencyTestButton />
            <AboutButton />
          </div>
        </div>
      </header>
      <section
        aria-label="Use cases"
        className="mx-auto max-w-7xl space-y-2 px-4 pt-6 sm:px-8"
      >
        <p className="font-medium">
          Pair Programming · Technical Interviews · Teaching &amp; Workshops
        </p>
        <p className="text-muted-foreground text-sm">
          No signup. Save directly to Git. Rooms expire after everyone has
          disconnected for 5 minutes with the default server configuration.
        </p>
      </section>
      <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-8 sm:px-8 lg:grid-cols-[minmax(18rem,24rem)_1fr] lg:py-16">
        <section className="min-w-0 space-y-7 lg:sticky lg:top-8">
          <header className="space-y-2">
            <h1 className="text-4xl leading-tight font-semibold tracking-tight">
              Build together.
              <span className="text-primary block">From the first line.</span>
            </h1>
            <p className="text-muted-foreground">
              Create a room or join your team with an invite. No account
              required.
            </p>
          </header>
          <Suspense fallback={<p role="status">Loading room access…</p>}>
            <RoomAccessForm roomId={roomId} />
          </Suspense>
        </section>
        <section
          aria-labelledby="workspace-heading"
          className="border-border bg-card min-w-0 space-y-5 rounded-2xl border p-4 sm:p-6"
        >
          <h2 className="text-xl font-semibold" id="workspace-heading">
            Inside a room
          </h2>
          <ShowcaseGrid />
        </section>
      </div>
      <footer className="border-border text-muted-foreground flex flex-wrap justify-between gap-3 border-t p-6 text-sm">
        <span>In a room · Ctrl/⌘+Shift+P commands · Ctrl/⌘+S save file</span>
        <a
          className="underline"
          href="https://github.com/Nathishwar-prog/CodeX"
        >
          Project &amp; documentation
        </a>
      </footer>
    </main>
  );
}
