"use client";
import { useRoomAccess } from "@/lib/realtime/room-context";
import { useRunInput } from "@/lib/realtime/use-run-input";
import { useWorkbench } from "./workbench-provider";

export const RunInputs = () => {
  const { files } = useWorkbench();
  const { canEdit } = useRoomAccess();
  const { args, stdin, update } = useRunInput(files.activeFile?.id ?? "");
  return (
    <details className="border-wb-border shrink-0 border-b px-3 py-2 text-xs">
      <summary className="cursor-pointer">
        Run input · {files.activeFile?.name} · Ctrl/⌘+Enter to run
      </summary>
      <div className="grid gap-2 pt-2 sm:grid-cols-2">
        <label>
          Arguments (one per line)
          <textarea
            aria-label="Shared CLI arguments"
            className="bg-wb-editor border-wb-border mt-1 w-full rounded border p-2"
            disabled={!(canEdit && files.activeFile)}
            maxLength={8000}
            onChange={(event) =>
              update({ args: event.target.value.split("\n") })
            }
            rows={2}
            value={args.join("\n")}
          />
        </label>
        <label>
          Standard input
          <textarea
            aria-label="Shared standard input"
            className="bg-wb-editor border-wb-border mt-1 w-full rounded border p-2"
            disabled={!(canEdit && files.activeFile)}
            maxLength={64_000}
            onChange={(event) => update({ stdin: event.target.value })}
            rows={2}
            value={stdin}
          />
        </label>
      </div>
    </details>
  );
};
