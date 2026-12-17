"use client";
import { useEffect, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useRoomAccess, useRoomConnection } from "@/lib/realtime/room-context";
import { useRoomSession } from "@/lib/realtime/use-room-session";
export const SessionTimer = () => {
  const room = useRoomConnection();
  const { isHost } = useRoomAccess();
  const session = useRoomSession();
  const [now, setNow] = useState(0);
  const [mode, setMode] = useState<"stopwatch" | "countdown">("stopwatch");
  const [minutes, setMinutes] = useState(30);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    setNow(Date.now());
    return () => clearInterval(id);
  }, []);
  const timer = session?.timer;
  useEffect(() => {
    if (timer) {
      setMode(timer.mode);
      setMinutes(timer.durationMs / 60_000);
    }
  }, [timer?.mode, timer?.durationMs]);
  const elapsed =
    (timer?.elapsedMs ?? 0) +
    (timer?.startedAt ? Math.max(0, now - timer.startedAt) : 0);
  const seconds = Math.floor(
    Math.max(
      0,
      timer?.mode === "countdown" ? timer.durationMs - elapsed : elapsed
    ) / 1000
  );
  const display = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            className="border-wb-border cursor-pointer rounded-full border px-2 py-1 font-mono text-xs"
            type="button"
          >
            {timer?.mode === "countdown" ? "Timer" : "Stopwatch"} {display}
          </button>
        }
      />
      <PopoverContent
        align="end"
        className="bg-wb-chrome border-wb-border w-60 space-y-2 rounded-lg border p-3 text-xs shadow-lg"
      >
        <p>{timer?.startedAt ? "Running" : "Paused"} · Shared with everyone</p>
        {isHost ? (
          <>
            <label className="block">
              Mode
              <select
                className="bg-wb-editor ml-2 rounded border p-1"
                onChange={(event) =>
                  setMode(
                    event.target.value === "countdown"
                      ? "countdown"
                      : "stopwatch"
                  )
                }
                value={mode}
              >
                <option value="stopwatch">Stopwatch</option>
                <option value="countdown">Countdown</option>
              </select>
            </label>
            <label className="block">
              Minutes
              <input
                className="bg-wb-editor ml-2 w-16 rounded border p-1"
                max={1440}
                min={1}
                onChange={(event) => setMinutes(Number(event.target.value))}
                type="number"
                value={minutes}
              />
            </label>
            <div className="flex gap-2">
              {(["start", "pause", "reset"] as const).map((action) => (
                <button
                  className="hover:bg-wb-hover rounded border px-2 py-1 capitalize"
                  disabled={
                    !Number.isInteger(minutes) || minutes < 1 || minutes > 1440
                  }
                  key={action}
                  onClick={() =>
                    room?.send({
                      action,
                      durationMs:
                        action === "start"
                          ? minutes * 60_000
                          : (timer?.durationMs ?? minutes * 60_000),
                      mode: action === "start" ? mode : (timer?.mode ?? mode),
                      type: "timer",
                    })
                  }
                  type="button"
                >
                  {action}
                </button>
              ))}
            </div>
          </>
        ) : (
          <p>The host controls this timer.</p>
        )}
      </PopoverContent>
    </Popover>
  );
};
