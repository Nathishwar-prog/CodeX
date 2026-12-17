/**
 * The room's title bar: menus on the left, a search box that opens the
 * command palette in the middle, and who's here, sharing and layout toggles
 * on the right.
 *
 * By Dulapah Vibulsanti (https://dulapahv.dev)
 */

"use client";

import {
  BrowserIcon,
  ExportIcon,
  MagnifyingGlassIcon,
  SidebarSimpleIcon,
  SquareHalfBottomIcon,
} from "@phosphor-icons/react";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { Toolbar } from "@/components/toolbar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { UserList } from "@/components/user-list";
import { exportRoom } from "@/lib/realtime/export-room";
import { useRoomConnection, useRoomUsers } from "@/lib/realtime/room-context";

import { SessionTimer } from "./session-timer";
import { WorkbenchAction } from "./view-header";
import { useWorkbench } from "./workbench-provider";

export const TitleBar = () => {
  const { layout, platform, roomId, showPalette, showShare, togglePart } =
    useWorkbench();
  const users = useRoomUsers();
  const room = useRoomConnection();
  const [copied, setCopied] = useState(false);
  const connected = useSyncExternalStore(
    room?.subscribeStatus ?? (() => () => undefined),
    room?.getStatus ?? (() => "reconnecting"),
    () => "reconnecting"
  );
  const modKey = platform === "mac" ? "⌘" : "Ctrl";

  // The search box is centred while there's room, and shrinks before it
  // covers the menus
  return (
    <header className="bg-wb-chrome border-wb-border text-wb-fg flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2 lg:px-4">
      <div className="flex min-w-0 items-center">
        <Image
          alt=""
          className="mr-2 size-6 shrink-0"
          height={16}
          src="/images/codex-logo.svg"
          width={16}
        />
        <span className="border-wb-border mr-2 hidden border-r pr-3 text-sm font-semibold tracking-tight xl:inline">
          CodeX
        </span>
        <Toolbar />
      </div>

      <Tooltip>
        <TooltipTrigger
          render={
            <button
              aria-label="Search files & commands"
              className="border-wb-border bg-wb-hover text-wb-muted hover:bg-wb-active hover:text-wb-fg flex h-8 min-w-0 items-center justify-between gap-2 rounded-lg border px-3 text-xs sm:min-w-64"
              onClick={showPalette}
              type="button"
            >
              <MagnifyingGlassIcon aria-hidden="true" className="size-3.5" />
              <span className="truncate">Search files &amp; commands…</span>
              <kbd className="border-wb-border hidden rounded border px-1 font-mono text-[10px] lg:inline">
                {modKey}+Shift+P
              </kbd>
            </button>
          }
        />
        <TooltipContent side="bottom">
          Search commands ({modKey}+Shift+P)
        </TooltipContent>
      </Tooltip>

      <div className="flex min-w-0 flex-wrap items-center justify-end gap-1">
        <span
          className="border-wb-border bg-wb-hover text-wb-muted rounded-full border px-2 py-1 text-xs"
          role="status"
        >
          {connected}
        </span>
        <Button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(roomId);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              setCopied(false);
            }
          }}
          size="sm"
          variant="ghost"
        >
          {" "}
          {copied ? "Copied" : `Room ${roomId}`}{" "}
        </Button>
        <Button
          disabled={!room}
          onClick={() => {
            if (room) {
              exportRoom(room.doc, room.roomId);
            }
          }}
          size="sm"
          variant="ghost"
        >
          Export ZIP
        </Button>
        <SessionTimer />
        <UserList users={users} />
        <Button
          aria-haspopup="dialog"
          aria-label="Share this coding room"
          className="bg-wb-accent hover:bg-wb-accent/90 h-8 gap-1.5 rounded-md px-3 text-xs font-semibold text-white hover:text-white"
          onClick={showShare}
          size="sm"
          variant="ghost"
        >
          <ExportIcon aria-hidden="true" className="size-3.5" />
          Share
        </Button>
        <div aria-hidden="true" className="bg-wb-border mx-1 h-4 w-px" />
        <WorkbenchAction
          isPressed={layout.isSideBarOpen}
          label="Toggle Primary Side Bar"
          onClick={() => togglePart("isSideBarOpen")}
          shortcut={`${modKey}+B`}
        >
          <SidebarSimpleIcon
            weight={layout.isSideBarOpen ? "fill" : "regular"}
          />
        </WorkbenchAction>
        <WorkbenchAction
          isPressed={layout.isPanelOpen}
          label="Toggle Panel"
          onClick={() => togglePart("isPanelOpen")}
          shortcut={`${modKey}+J`}
        >
          <SquareHalfBottomIcon
            weight={layout.isPanelOpen ? "fill" : "regular"}
          />
        </WorkbenchAction>
        <WorkbenchAction
          isPressed={layout.isPreviewOpen}
          label="Toggle Live Preview"
          onClick={() => togglePart("isPreviewOpen")}
        >
          <BrowserIcon weight={layout.isPreviewOpen ? "fill" : "regular"} />
        </WorkbenchAction>
        <WorkbenchAction
          isPressed={layout.isCallOpen}
          label="Toggle Video Call"
          onClick={() => togglePart("isCallOpen")}
        >
          <SidebarSimpleIcon
            className="-scale-x-100"
            weight={layout.isCallOpen ? "fill" : "regular"}
          />
        </WorkbenchAction>
      </div>
    </header>
  );
};
