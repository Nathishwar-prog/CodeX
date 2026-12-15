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
      <header className="border-border border-b">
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
      <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-8 sm:px-8 lg:grid-cols-[minmax(18rem,24rem)_1fr] lg:py-12">
        <section className="min-w-0 space-y-6">
          <header className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">
              Collaborative coding rooms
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
          className="min-w-0 space-y-4"
        >
          <h2 className="text-xl font-semibold" id="workspace-heading">
            Inside a room
          </h2>
          <ShowcaseGrid />
        </section>
      </div>
    </main>
  );
}
