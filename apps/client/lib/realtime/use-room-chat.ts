"use client";

import type { ChatMessage } from "@codex/types/realtime";
import { useEffect, useState } from "react";
import { useRoomConnection } from "./room-context";

export const useRoomChat = () => {
  const room = useRoomConnection();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  useEffect(() => {
    if (!room) {
      return;
    }
    const chat = room.doc.getArray<ChatMessage>("chat");
    const update = () =>
      setMessages(
        chat
          .toArray()
          .filter(
            (message) =>
              typeof message?.text === "string" &&
              typeof message.id === "string" &&
              typeof message.author === "string" &&
              (!message.reference ||
                (typeof message.reference.file === "string" &&
                  typeof message.reference.name === "string" &&
                  Number.isSafeInteger(message.reference.start) &&
                  Number.isSafeInteger(message.reference.end) &&
                  message.reference.start > 0 &&
                  message.reference.end >= message.reference.start))
          )
          .slice(-200)
      );
    update();
    chat.observe(update);
    return () => chat.unobserve(update);
  }, [room]);
  return messages;
};
