import { ROOM_DOC } from "@codex/types/realtime";
import { strToU8, zipSync } from "fflate";
import { type Doc, encodeStateAsUpdate, XmlText } from "yjs";
import { getFileText, readFiles } from "./room-files";

export const exportRoom = (doc: Doc, roomId: string) => {
  const entries: Record<string, Uint8Array> = {};
  for (const file of readFiles(doc)) {
    const safeName = file.name
      .replaceAll("\\", "/")
      .split("/")
      .filter((part) => part && part !== "." && part !== "..")
      .join("/");
    entries[`files/${encodeURIComponent(file.id)}/${safeName || "untitled"}`] =
      strToU8(getFileText(doc, file.id)?.toString() ?? "");
  }
  entries["notepad.xml"] = strToU8(doc.get(ROOM_DOC.notes, XmlText).toString());
  entries["room.yjs"] = encodeStateAsUpdate(doc);
  entries["README.txt"] = strToU8(
    "Room export. Files are grouped by their IDs to prevent filename collisions. notepad.xml preserves the shared rich-text document. room.yjs contains the full Yjs document for recovery."
  );
  const bytes = zipSync(entries);
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(bytes)], { type: "application/zip" })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `codex-${roomId}.zip`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
