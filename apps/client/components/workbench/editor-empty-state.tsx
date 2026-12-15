/**
 * Shown in the editor once every tab is closed, with ways to get going like
 * VS Code's empty editor.
 *
 * By Dulapah Vibulsanti (https://dulapahv.dev)
 */

"use client";

import { useRoomAccess } from "@/lib/realtime/room-context";

import { useWorkbench } from "./workbench-provider";

export const EditorEmptyState = () => {
  const { actions, platform, showView } = useWorkbench();
  const { canEdit } = useRoomAccess();
  const modKey = platform === "mac" ? "⌘" : "Ctrl";

  const entries = [
    {
      label: "Show All Commands",
      onClick: actions?.commandPalette,
      shortcut: `${modKey}+Shift+P`,
    },
    { label: "Show Explorer", onClick: () => showView("explorer") },
    // Viewers can't add files
    ...(canEdit
      ? [
          { label: "New File", onClick: actions?.newFile },
          {
            label: "Open from Local",
            onClick: actions?.openLocal,
            shortcut: `${modKey}+O`,
          },
        ]
      : []),
  ];

  return (
    <div className="bg-wb-editor text-wb-muted absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 text-[13px]">
      <p>No file is open</p>
      <ul className="flex w-full max-w-xs flex-col gap-1 px-3">
        {entries.map(({ label, onClick, shortcut }) => (
          <li key={label}>
            <button
              className="hover:text-wb-fg focus-visible:text-wb-fg hover:bg-wb-hover focus-visible:outline-wb-fg flex w-full items-center justify-between gap-2 rounded px-3 py-2 text-left focus-visible:outline-2 disabled:opacity-50"
              disabled={!onClick}
              onClick={onClick}
              type="button"
            >
              <span className="min-w-0">{label}</span>
              <span className="text-wb-fg/70 font-mono text-xs">
                {shortcut ?? ""}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
