"use client";

import "@excalidraw/excalidraw/index.css";
import { Excalidraw } from "@excalidraw/excalidraw";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { useEffect, useRef, useState } from "react";
import { useRoomAccess, useRoomConnection } from "@/lib/realtime/room-context";

export default function Whiteboard() {
  const room = useRoomConnection();
  const { canEdit } = useRoomAccess();
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const applying = useRef(false);
  useEffect(() => {
    if (!(room && api)) {
      return;
    }
    const elements = room.doc.getMap<ExcalidrawElement>("whiteboard-elements");
    const apply = () => {
      applying.current = true;
      api.updateScene({ elements: [...elements.values()] });
      applying.current = false;
    };
    apply();
    elements.observe(apply);
    return () => elements.unobserve(apply);
  }, [room, api]);
  return (
    <section aria-label="Shared whiteboard" className="h-full min-h-80 w-full">
      <Excalidraw
        aiEnabled={false}
        excalidrawAPI={setApi}
        isCollaborating
        onChange={(next) => {
          if (!(room && canEdit) || applying.current) {
            return;
          }
          const elements = room.doc.getMap<ExcalidrawElement>(
            "whiteboard-elements"
          );
          room.doc.transact(() => {
            for (const element of next) {
              const previous = elements.get(element.id);
              if (
                !previous ||
                element.version > previous.version ||
                (element.version === previous.version &&
                  element.versionNonce < previous.versionNonce)
              ) {
                elements.set(element.id, element);
              }
            }
          });
        }}
        theme="dark"
        UIOptions={{
          canvasActions: {
            export: false,
            loadScene: false,
            saveToActiveFile: false,
          },
          tools: { image: false },
        }}
        viewModeEnabled={!canEdit}
      />
    </section>
  );
}
