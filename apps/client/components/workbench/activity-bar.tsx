/**
 * The strip of view icons down the left edge, which picks what the side bar
 * shows, with leaving the room and the manage menu at the bottom.
 *
 * By Dulapah Vibulsanti (https://dulapahv.dev)
 */

"use client";

import {
  CameraIcon,
  ChatCircleIcon,
  FilesIcon,
  GearSixIcon,
  GitBranchIcon,
  type Icon,
  NotebookIcon,
  PencilSimpleIcon,
  SignOutIcon,
  UsersIcon,
} from "@phosphor-icons/react";

import { useEffect, useState } from "react";
import { useDeferredMenuAction } from "@/components/toolbar/hooks/use-deferred-menu-action";
import type { ToolbarActions } from "@/components/toolbar/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRoomUsers } from "@/lib/realtime/room-context";
import { useRoomChat } from "@/lib/realtime/use-room-chat";
import { cn } from "@/lib/utils";

import { SIDE_BAR_VIEW_LABELS, type SideBarView } from "./types";
import { useWorkbench } from "./workbench-provider";

const VIEWS: { icon: Icon; view: SideBarView }[] = [
  { icon: CameraIcon, view: "snapshots" },
  { icon: PencilSimpleIcon, view: "whiteboard" },
  { icon: ChatCircleIcon, view: "chat" },
  { icon: FilesIcon, view: "explorer" },
  { icon: NotebookIcon, view: "notepad" },
  { icon: UsersIcon, view: "participants" },
  { icon: GitBranchIcon, view: "repository" },
];

const ITEM_CLASS =
  "text-wb-muted hover:text-wb-fg focus-visible:text-wb-fg hover:bg-wb-hover relative flex h-10 w-full flex-col items-center justify-center gap-1 rounded-lg xl:h-14 outline-none focus-visible:ring-1 focus-visible:ring-wb-accent focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50";

const ManageMenu = ({
  actions,
  modKey,
}: {
  actions: ToolbarActions;
  modKey: string;
}) => {
  const { restoreFocus, runPendingAction, selectAction } =
    useDeferredMenuAction(actions);

  return (
    <DropdownMenu onOpenChangeComplete={runPendingAction}>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <button
                  aria-label="Manage"
                  className={ITEM_CLASS}
                  type="button"
                >
                  <GearSixIcon className="size-6" />
                </button>
              }
            />
          }
        />
        <TooltipContent side="right">Manage</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        align="end"
        className="w-56"
        finalFocus={restoreFocus}
        side="right"
      >
        <DropdownMenuItem onClick={() => selectAction("commandPalette")}>
          Command Palette…
          <DropdownMenuShortcut>{modKey}+Shift+P</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => selectAction("settings")}>
          Settings
          <DropdownMenuShortcut>{modKey}+,</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => selectAction("colorTheme")}>
          Color Theme…
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => selectAction("manual")}>
          Manual
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => selectAction("about")}>
          About
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const ActivityBar = () => {
  const { actions, layout, openView, platform, showLeave } = useWorkbench();
  const users = useRoomUsers();
  const messages = useRoomChat();
  const [seen, setSeen] = useState<string>();
  const latest = messages.at(-1)?.id;
  const chatOpen = layout.isSideBarOpen && layout.sideBarView === "chat";
  useEffect(() => {
    if (chatOpen) {
      setSeen(latest);
    }
  }, [chatOpen, latest]);
  const unread = chatOpen
    ? 0
    : messages.slice(
        seen ? messages.findIndex((message) => message.id === seen) + 1 : 0
      ).length;
  const modKey = platform === "mac" ? "⌘" : "Ctrl";

  return (
    <nav
      aria-label="Views"
      className="bg-wb-chrome border-wb-border flex w-12 shrink-0 flex-col justify-between overflow-y-auto border-r px-1 py-2 xl:w-20"
    >
      <ul className="space-y-1">
        {VIEWS.map(({ icon: ViewIcon, view }) => {
          const label = SIDE_BAR_VIEW_LABELS[view];
          const isActive = layout.isSideBarOpen && layout.sideBarView === view;
          return (
            <li key={view}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      aria-label={label}
                      aria-pressed={isActive}
                      className={cn(
                        ITEM_CLASS,
                        isActive &&
                          "text-wb-fg bg-[var(--studio-selection)] font-semibold"
                      )}
                      onClick={() => openView(view)}
                      type="button"
                    >
                      <ViewIcon
                        className="size-5"
                        weight={isActive ? "fill" : "regular"}
                      />
                      <span className="hidden text-[10px] xl:block">
                        {label}
                      </span>
                      {view === "chat" && unread > 0 && (
                        <span
                          className="bg-wb-accent absolute top-0 right-0 rounded-full px-1 text-[10px] text-white"
                          title={`${unread} unread messages`}
                        >
                          {unread}
                        </span>
                      )}
                      {view === "participants" && users.length > 0 && (
                        <span
                          aria-hidden="true"
                          className="bg-wb-accent absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-semibold text-white"
                        >
                          {users.length}
                        </span>
                      )}
                    </button>
                  }
                />
                <TooltipContent side="right">{label}</TooltipContent>
              </Tooltip>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col">
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                aria-haspopup="dialog"
                aria-label="Leave room"
                className={cn(ITEM_CLASS, "hover:text-red-500")}
                onClick={showLeave}
                type="button"
              >
                <SignOutIcon className="size-6" />
              </button>
            }
          />
          <TooltipContent side="right">Leave Room ({modKey}+Q)</TooltipContent>
        </Tooltip>
        {actions ? (
          <ManageMenu actions={actions} modKey={modKey} />
        ) : (
          <button
            aria-label="Manage"
            className={ITEM_CLASS}
            disabled
            type="button"
          >
            <GearSixIcon className="size-6" />
          </button>
        )}
      </div>
    </nav>
  );
};
