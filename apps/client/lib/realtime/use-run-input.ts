"use client";
import { useEffect, useState } from "react";
import { useRoomAccess, useRoomConnection } from "./room-context";

interface RunInput {
  args: string[];
  stdin: string;
}
const EMPTY: RunInput = { args: [], stdin: "" };
export const useRunInput = (fileId: string) => {
  const room = useRoomConnection();
  const { canEdit } = useRoomAccess();
  const [input, setInput] = useState(EMPTY);
  useEffect(() => {
    if (!room) {
      return;
    }
    const inputs = room.doc.getMap<RunInput>("run-inputs");
    const update = () => {
      const value = inputs.get(fileId);
      setInput(
        value &&
          Array.isArray(value.args) &&
          value.args.every((arg) => typeof arg === "string") &&
          typeof value.stdin === "string"
          ? value
          : EMPTY
      );
    };
    update();
    inputs.observe(update);
    return () => inputs.unobserve(update);
  }, [room, fileId]);
  const update = (changes: Partial<RunInput>) => {
    if (!(room && canEdit)) {
      return;
    }
    const inputs = room.doc.getMap<RunInput>("run-inputs");
    inputs.set(fileId, { ...(inputs.get(fileId) ?? EMPTY), ...changes });
  };
  return { ...input, update };
};
