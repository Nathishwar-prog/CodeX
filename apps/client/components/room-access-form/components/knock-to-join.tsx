"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { BASE_SERVER_URL } from "@/lib/constants";
import { getSeatClaim, seats } from "@/lib/realtime/room-tokens";
import { storage } from "@/lib/services/storage";

export const KnockToJoin = ({
  roomId,
  name,
}: {
  roomId: string;
  name: string;
}) => {
  const router = useRouter();
  const [id, setId] = useState<string>();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const normalized = roomId.replaceAll("-", "").toUpperCase();
  const request = async (requestId?: string) => {
    const { browser } = getSeatClaim(normalized);
    const response = await fetch(
      `${BASE_SERVER_URL}/rooms/${normalized}/knock`,
      {
        body: JSON.stringify({ browser, id: requestId, name }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      }
    );
    if (!response.ok) {
      throw new Error("Could not request entry. Please try again.");
    }
    return response.json() as Promise<{
      status: string;
      id?: string;
      token?: string;
    }>;
  };
  useEffect(() => {
    if (!id) {
      return;
    }
    let active = true;
    const poll = async () => {
      const result = await request(id).catch(() => null);
      if (!(active && result)) {
        return;
      }
      if (result.status === "approved" && result.token) {
        seats.save(normalized, result.token);
        storage.setUsername(name);
        router.push(`/room/${roomId}`);
        return;
      }
      if (result.status !== "pending") {
        const message =
          result.status === "denied"
            ? "The host declined your request."
            : "This request expired or is unavailable.";
        setStatus(message);
        setId(undefined);
      }
    };
    const interval = setInterval(poll, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [id, name, normalized, roomId, router]);
  return (
    <div className="space-y-2">
      <Button
        disabled={busy || Boolean(id)}
        onClick={async () => {
          setBusy(true);
          try {
            const result = await request();
            setId(result.id);
            setStatus(
              result.status === "pending"
                ? "Request sent. Waiting for the host…"
                : "Join requests are unavailable. Ask the host to enable them."
            );
          } catch (error) {
            setStatus(
              error instanceof Error ? error.message : "Request failed"
            );
          } finally {
            setBusy(false);
          }
        }}
        type="button"
        variant="secondary"
      >
        Request to Join
      </Button>
      <p className="text-muted-foreground text-xs" role="status">
        {status}
      </p>
    </div>
  );
};
