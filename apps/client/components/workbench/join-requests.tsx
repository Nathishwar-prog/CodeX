"use client";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useRoomAccess, useRoomConnection } from "@/lib/realtime/room-context";
import { useRoomSession } from "@/lib/realtime/use-room-session";
export const JoinRequests = () => {
  const room = useRoomConnection();
  const { isHost } = useRoomAccess();
  const session = useRoomSession();
  const seen = useRef(new Set<string>());
  useEffect(() => {
    if (!isHost) {
      return;
    }
    for (const request of session?.requests ?? []) {
      if (seen.current.has(request.id)) {
        continue;
      }
      seen.current.add(request.id);
      toast(`${request.name} requests to join`, {
        action: {
          label: "Approve",
          onClick: () =>
            room?.send({
              approved: true,
              id: request.id,
              type: "decide-knock",
            }),
        },
        cancel: {
          label: "Deny",
          onClick: () =>
            room?.send({
              approved: false,
              id: request.id,
              type: "decide-knock",
            }),
        },
        id: request.id,
      });
    }
  }, [isHost, room, session]);
  if (!isHost) {
    return null;
  }
  return (
    <section
      aria-label="Join requests"
      className="border-wb-border space-y-2 border-t p-3 text-xs"
    >
      <label className="flex items-center gap-2">
        <input
          checked={session?.knockingAllowed ?? false}
          onChange={(event) =>
            room?.send({
              enabled: event.target.checked,
              type: "allow-knocking",
            })
          }
          type="checkbox"
        />
        Allow requests when locked
      </label>
      <div aria-live="polite">
        {session?.requests.map((request) => (
          <div className="bg-wb-hover space-y-2 rounded p-2" key={request.id}>
            <p>{request.name} requests to join.</p>
            <div className="flex gap-2">
              {[true, false].map((approved) => (
                <button
                  className="rounded border px-2 py-1"
                  key={String(approved)}
                  onClick={() =>
                    room?.send({
                      approved,
                      id: request.id,
                      type: "decide-knock",
                    })
                  }
                  type="button"
                >
                  {approved ? "Approve" : "Deny"}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
