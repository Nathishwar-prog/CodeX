"use client";

import { useEffect } from "react";
import { useFollowUserId } from "@/hooks/use-follow-user-id";
import { useRoomUsers } from "@/lib/realtime/room-context";
import { storage } from "@/lib/services/storage";

export const FollowBanner = () => {
  const id = useFollowUserId();
  const user = useRoomUsers().find((person) => person.id === id);
  useEffect(() => {
    if (!id) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        storage.setFollowUserId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id]);
  if (!user) {
    return null;
  }
  return (
    <div
      className="bg-wb-chrome border-wb-border text-wb-fg flex items-center justify-between gap-2 border-b px-3 py-2 text-xs"
      role="status"
    >
      <span>Following {user.username}</span>
      <button
        className="rounded border px-2 py-1"
        onClick={() => storage.setFollowUserId(null)}
        type="button"
      >
        Unfollow · Esc
      </button>
    </div>
  );
};
