"use client";

import type {
  CodeCommentReply as Reply,
  CodeAnnotation as Thread,
} from "@codex/types/realtime";
import { useEffect, useState } from "react";
import * as Y from "yjs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRoomAccess, useRoomConnection } from "@/lib/realtime/room-context";
import { useWorkbench } from "./workbench-provider";

export const Annotations = () => {
  const room = useRoomConnection();
  const { editor, files } = useWorkbench();
  const { canEdit } = useRoomAccess();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<{
    file: string;
    start: number;
    end: number;
  }>();
  const [replyTo, setReplyTo] = useState<string>();
  const [text, setText] = useState("");
  useEffect(() => {
    if (!room) {
      return;
    }
    const map = room.doc.getMap<Y.Map<unknown>>("annotations");
    const update = () =>
      setThreads(
        [...map.entries()].map(([id, entry]) => ({
          end: entry.get("end") as number,
          file: entry.get("file") as string,
          id,
          replies: (entry.get("replies") as Y.Array<Reply>).toArray(),
          resolved: entry.get("resolved") === true,
          start: entry.get("start") as number,
        }))
      );
    update();
    map.observeDeep(update);
    return () => map.unobserveDeep(update);
  }, [room]);
  useEffect(() => {
    if (!(editor && canEdit)) {
      return;
    }
    const action = editor.addAction({
      contextMenuGroupId: "navigation",
      contextMenuOrder: 1.5,
      id: "codex.add-comment",
      label: "Add Comment",
      run: () => {
        const selection = editor.getSelection();
        const file = files.activeFile;
        if (selection && file) {
          setTarget({
            end: selection.endLineNumber,
            file: file.id,
            start: selection.startLineNumber,
          });
          setReplyTo(undefined);
          setOpen(true);
        }
      },
    });
    return () => action.dispose();
  }, [editor, files.activeFile, canEdit]);
  useEffect(() => {
    if (!editor) {
      return;
    }
    const collection = editor.createDecorationsCollection(
      threads
        .filter(
          (thread) => thread.file === files.activeFile?.id && !thread.resolved
        )
        .map((thread) => ({
          options: {
            hoverMessage: {
              value: "Discussion on this line. Open Comments to reply.",
            },
            isWholeLine: true,
            linesDecorationsClassName: "codex-comment-marker",
          },
          range: {
            endColumn: 1,
            endLineNumber: thread.end,
            startColumn: 1,
            startLineNumber: thread.start,
          },
        }))
    );
    return () => collection.clear();
  }, [editor, files.activeFile, threads]);
  return (
    <>
      <details className="border-wb-border max-h-52 shrink-0 overflow-auto border-b px-3 py-2 text-xs">
        <summary className="cursor-pointer">
          Comments ({threads.filter((thread) => !thread.resolved).length})
        </summary>
        {canEdit && (
          <Button
            onClick={() => editor?.getAction("codex.add-comment")?.run()}
            size="sm"
            variant="ghost"
          >
            Add Comment to Selection
          </Button>
        )}
        {threads.map((thread) => (
          <article
            className="border-wb-border my-2 space-y-1 rounded border p-2"
            key={thread.id}
          >
            <button
              className="text-wb-accent"
              onClick={() =>
                files.revealInFile(thread.file, {
                  endColumn: 1,
                  endLineNumber: thread.end,
                  startColumn: 1,
                  startLineNumber: thread.start,
                })
              }
              type="button"
            >
              {files.files.find((file) => file.id === thread.file)?.name ??
                "Deleted file"}
              :L{thread.start}-L{thread.end}{" "}
              {thread.resolved ? "· Resolved" : ""}
            </button>
            {thread.replies.map((reply) => (
              <p className="break-words whitespace-pre-wrap" key={reply.id}>
                <strong>{reply.author}: </strong>
                {reply.text}
              </p>
            ))}
            {canEdit && (
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setReplyTo(thread.id);
                    setTarget(undefined);
                    setOpen(true);
                  }}
                  size="sm"
                  variant="ghost"
                >
                  Reply
                </Button>
                <Button
                  onClick={() =>
                    room?.doc
                      .getMap<Y.Map<unknown>>("annotations")
                      .get(thread.id)
                      ?.set("resolved", !thread.resolved)
                  }
                  size="sm"
                  variant="ghost"
                >
                  {thread.resolved ? "Reopen" : "Resolve"}
                </Button>
              </div>
            )}
          </article>
        ))}
      </details>
      <Dialog
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) {
            setText("");
          }
        }}
        open={open}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {replyTo ? "Reply to comment" : "Add Comment"}
            </DialogTitle>
            <DialogDescription>
              Shared with everyone in this room.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (!(room && canEdit && text.trim())) {
                return;
              }
              const map = room.doc.getMap<Y.Map<unknown>>("annotations");
              room.doc.transact(() => {
                let entry = replyTo ? map.get(replyTo) : undefined;
                if (!entry && target) {
                  entry = new Y.Map();
                  entry.set("file", target.file);
                  entry.set("start", target.start);
                  entry.set("end", target.end);
                  entry.set("resolved", false);
                  entry.set("replies", new Y.Array<Reply>());
                  map.set(crypto.randomUUID(), entry);
                }
                (entry?.get("replies") as Y.Array<Reply> | undefined)?.push([
                  {
                    author:
                      room.getPresence().get(room.clientId)?.user?.name ??
                      "Participant",
                    id: crypto.randomUUID(),
                    text: text.trim(),
                  },
                ]);
              });
              setOpen(false);
              setText("");
            }}
          >
            <label>
              Comment
              <textarea
                autoFocus
                className="bg-wb-editor border-wb-border mt-1 w-full rounded border p-2"
                maxLength={2000}
                onChange={(event) => setText(event.target.value)}
                rows={4}
                value={text}
              />
            </label>
            <Button disabled={!(text.trim() && canEdit)} type="submit">
              Post comment
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
