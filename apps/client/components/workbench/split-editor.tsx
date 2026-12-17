"use client";

import { useEffect, useRef, useState } from "react";
import { useRoomAccess } from "@/lib/realtime/room-context";
import { useWorkbench } from "./workbench-provider";

export const SplitEditor = () => {
  const { files, monaco } = useWorkbench();
  const { canEdit } = useRoomAccess();
  const container = useRef<HTMLDivElement>(null);
  const [id, setId] = useState(files.activeFile?.id ?? "");
  const selected =
    files.files.find((file) => file.id === id) ?? files.activeFile;
  useEffect(() => {
    const model = selected && files.fileModels?.getModel(selected.id);
    if (!(monaco && container.current && model)) {
      return;
    }
    const editor = monaco.editor.create(container.current, {
      ariaLabel: "Split code editor",
      automaticLayout: true,
      fontFamily: "var(--font-geist-mono)",
      minimap: { enabled: false },
      model,
      readOnly: !canEdit,
    });
    editor.addAction({
      id: "codex.split.undo",
      keybindings: [
        // biome-ignore lint/suspicious/noBitwiseOperators: Monaco keybindings are bit flags
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyZ,
      ],
      label: "Undo",
      run: () => {
        if (canEdit && selected) {
          files.fileModels?.undo(selected.id);
        }
      },
    });
    editor.addAction({
      id: "codex.split.redo",
      keybindings: [
        // biome-ignore lint/suspicious/noBitwiseOperators: Monaco keybindings are bit flags
        monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyZ,
      ],
      label: "Redo",
      run: () => {
        if (canEdit && selected) {
          files.fileModels?.redo(selected.id);
        }
      },
    });
    return () => {
      editor.setModel(null);
      editor.dispose();
    };
  }, [monaco, files.fileModels, selected, canEdit]);
  return (
    <section
      aria-label="Split Editor"
      className="border-wb-border flex min-h-48 min-w-0 flex-1 flex-col border-l"
    >
      <label className="border-wb-border flex items-center gap-2 border-b p-2 text-xs">
        Second file
        <select
          aria-label="Second editor file"
          className="bg-wb-chrome min-w-0 flex-1 rounded border p-1"
          onChange={(event) => setId(event.target.value)}
          value={selected?.id ?? ""}
        >
          {files.files.map((file) => (
            <option key={file.id} value={file.id}>
              {file.name}
            </option>
          ))}
        </select>
      </label>
      <div className="min-h-0 flex-1" ref={container} />
    </section>
  );
};
