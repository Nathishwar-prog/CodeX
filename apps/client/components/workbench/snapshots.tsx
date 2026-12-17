"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useRoomAccess, useRoomConnection } from "@/lib/realtime/room-context";
import {
  createFile,
  deleteFile,
  getFileText,
  observeFileContents,
  readFiles,
} from "@/lib/realtime/room-files";
import { useWorkbench } from "./workbench-provider";

interface Snapshot {
  createdAt: number;
  files: { name: string; language: string; content: string }[];
  id: string;
  name: string;
}
export const Snapshots = () => {
  const room = useRoomConnection();
  const { canEdit } = useRoomAccess();
  const { files } = useWorkbench();
  const [name, setName] = useState("");
  const [items, setItems] = useState<Snapshot[]>([]);
  const [selected, setSelected] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!room) {
      return;
    }
    const snapshots = room.doc.getMap<Snapshot>("snapshots");
    const update = () =>
      setItems(
        [...snapshots.values()].sort((a, b) => b.createdAt - a.createdAt)
      );
    update();
    snapshots.observe(update);
    const stopContents = observeFileContents(room.doc, update);
    return () => {
      snapshots.unobserve(update);
      stopContents();
    };
  }, [room]);
  const snapshot = items.find((item) => item.id === selected);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3 text-sm">
      <p className="text-wb-muted text-xs">
        Checkpoints last for this room's lifetime. Download a ZIP for a lasting
        backup.
      </p>
      {canEdit && (
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!(room && name.trim() && canEdit) || items.length >= 20) {
              return;
            }
            const id = crypto.randomUUID();
            room.doc.getMap<Snapshot>("snapshots").set(id, {
              createdAt: Date.now(),
              files: readFiles(room.doc).map((file) => ({
                content: getFileText(room.doc, file.id)?.toString() ?? "",
                language: file.language,
                name: file.name,
              })),
              id,
              name: name.trim(),
            });
            setName("");
            setSelected(id);
          }}
        >
          <label>
            Snapshot name
            <input
              className="bg-wb-editor border-wb-border mt-1 w-full rounded border p-2"
              maxLength={80}
              onChange={(event) => setName(event.target.value)}
              value={name}
            />
          </label>
          <Button
            disabled={!name.trim() || items.length >= 20}
            size="sm"
            type="submit"
          >
            Save Snapshot
          </Button>
          {items.length >= 20 && <p>Maximum 20 checkpoints per room.</p>}
        </form>
      )}
      <label>
        Compare snapshot
        <select
          className="bg-wb-editor border-wb-border mt-1 w-full rounded border p-2"
          onChange={(event) => {
            setSelected(event.target.value);
            setConfirm(false);
          }}
          value={selected ?? ""}
        >
          <option value="">Select a checkpoint</option>
          {items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      {snapshot && (
        <>
          {files.files
            .filter(
              (file) =>
                !snapshot.files.some((saved) => saved.name === file.name)
            )
            .map((file) => (
              <p className="text-xs" key={file.id}>
                {file.name} · Added since snapshot
              </p>
            ))}
          {snapshot.files.map((file) => {
            const current = files.files.find(
              (entry) => entry.name === file.name
            );
            const content =
              current && room
                ? getFileText(room.doc, current.id)?.toString()
                : undefined;
            return (
              <details
                className="border-wb-border rounded border p-2"
                key={file.name}
              >
                <summary>
                  {file.name} ·{" "}
                  {content === file.content ? "Unchanged" : "Changed"}
                </summary>
                <h4>Snapshot</h4>
                <pre className="overflow-auto text-xs">{file.content}</pre>
                <h4>Current</h4>
                <pre className="overflow-auto text-xs">
                  {content ?? "File removed"}
                </pre>
              </details>
            );
          })}
          {canEdit && (
            <>
              <Button
                onClick={() => setConfirm(true)}
                size="sm"
                variant="secondary"
              >
                Restore Snapshot
              </Button>
              {confirm && (
                <div
                  className="border-wb-border space-y-2 rounded border p-2"
                  role="alert"
                >
                  <p>
                    Replace all current files for everyone with “{snapshot.name}
                    ”?
                  </p>
                  <Button
                    onClick={() => {
                      if (!(room && canEdit)) {
                        return;
                      }
                      let first = "";
                      room.doc.transact(() => {
                        for (const file of readFiles(room.doc)) {
                          deleteFile(room.doc, file.id);
                        }
                        for (const file of snapshot.files) {
                          const id = createFile(room.doc, file);
                          first ||= id;
                        }
                      });
                      if (first) {
                        files.openFile(first);
                      }
                      setConfirm(false);
                    }}
                    size="sm"
                    variant="destructive"
                  >
                    Confirm restore
                  </Button>
                  <Button
                    onClick={() => setConfirm(false)}
                    size="sm"
                    variant="ghost"
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};
