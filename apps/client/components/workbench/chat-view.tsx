"use client";

import type { ChatLineReference, ChatMessage } from "@codex/types/realtime";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRoomAccess, useRoomConnection } from "@/lib/realtime/room-context";
import { useRoomChat } from "@/lib/realtime/use-room-chat";
import { useWorkbench } from "./workbench-provider";

export const ChatView = () => {
  const room = useRoomConnection();
  const { canEdit } = useRoomAccess();
  const { editor, files } = useWorkbench();
  const messages = useRoomChat();
  const [text, setText] = useState("");
  const [reference, setReference] = useState<ChatLineReference>();
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 text-sm">
      <ol
        aria-label="Room messages"
        aria-live="polite"
        className="min-h-0 flex-1 space-y-3 overflow-auto"
      >
        {messages.map((message) => (
          <li
            className="border-wb-border rounded-lg border p-2"
            key={message.id}
          >
            <strong className="text-xs">{message.author}</strong>
            <p className="break-words whitespace-pre-wrap">{message.text}</p>
            {message.reference && (
              <button
                className="text-wb-accent mt-1 rounded border px-2 py-1 text-xs"
                onClick={() => {
                  const target = message.reference;
                  if (
                    target &&
                    files.files.some((file) => file.id === target.file)
                  ) {
                    files.revealInFile(target.file, {
                      endColumn: 1,
                      endLineNumber: target.end,
                      startColumn: 1,
                      startLineNumber: target.start,
                    });
                  }
                }}
                type="button"
              >
                [{message.reference.name}:L{message.reference.start}-L
                {message.reference.end}]
              </button>
            )}
          </li>
        ))}
      </ol>
      {canEdit ? (
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!(room && text.trim() && canEdit)) {
              return;
            }
            const chat = room.doc.getArray<ChatMessage>("chat");
            const message: ChatMessage = {
              author:
                room.getPresence().get(room.clientId)?.user?.name ??
                "Participant",
              createdAt: Date.now(),
              id: crypto.randomUUID(),
              text: text.trim().slice(0, 2000),
              ...(reference ? { reference } : {}),
            };
            room.doc.transact(() => {
              chat.push([message]);
              if (chat.length > 200) {
                chat.delete(0, chat.length - 200);
              }
            });
            setText("");
            setReference(undefined);
          }}
        >
          <label className="block" htmlFor="room-chat-message">
            Message
          </label>
          <textarea
            className="bg-wb-editor border-wb-border w-full rounded border p-2"
            id="room-chat-message"
            maxLength={2000}
            onChange={(event) => setText(event.target.value)}
            rows={3}
            value={text}
          />
          {reference && (
            <button
              className="text-xs"
              onClick={() => setReference(undefined)}
              type="button"
            >
              [{reference.name}:L{reference.start}-L{reference.end}] · Remove
            </button>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={!files.activeFile}
              onClick={() => {
                const selection = editor?.getSelection();
                const file = files.activeFile;
                if (file && selection) {
                  setReference({
                    end: selection.endLineNumber,
                    file: file.id,
                    name: file.name,
                    start: selection.startLineNumber,
                  });
                }
              }}
              size="sm"
              type="button"
              variant="secondary"
            >
              Reference Current Selection
            </Button>
            <Button disabled={!text.trim()} size="sm" type="submit">
              Send
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-wb-muted text-xs">
          View-only participants can read chat. Ask the host for editing access
          to send messages.
        </p>
      )}
    </div>
  );
};
