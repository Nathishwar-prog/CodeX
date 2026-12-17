import type { ServerMessage } from "@codex/types/realtime";
import { parseClientMessage } from "../src/validate";
import {
  connectPeer,
  createRoomPeer,
  SERVER_URL,
  settle,
  type TestPeer,
} from "./helpers";

const latestSession = (peer: TestPeer) =>
  (
    peer.messages.findLast((message) => message.type === "session") as
      | Extract<ServerMessage, { type: "session" }>
      | undefined
  )?.session;

describe("Session controls", () => {
  const peers: TestPeer[] = [];
  const track = (peer: TestPeer) => {
    peers.push(peer);
    return peer;
  };
  afterEach(() => {
    for (const peer of peers) {
      peer.leave();
    }
    peers.length = 0;
  });
  it("only lets the host control a timer, including after reconnect", async () => {
    const [host, id] = await createRoomPeer("Host");
    track(host);
    const guest = track(await connectPeer(id, "Guest"));
    guest.send({
      action: "start",
      durationMs: 60_000,
      mode: "countdown",
      type: "timer",
    });
    await settle();
    expect(latestSession(host)?.timer.startedAt).toBeNull();
    host.send({
      action: "start",
      durationMs: 60_000,
      mode: "countdown",
      type: "timer",
    });
    await settle();
    expect(latestSession(guest)?.timer.startedAt).toEqual(expect.any(Number));
    host.send({
      action: "pause",
      durationMs: 60_000,
      mode: "countdown",
      type: "timer",
    });
    await settle();
    expect(latestSession(guest)?.timer.startedAt).toBeNull();
    expect(latestSession(guest)?.timer.elapsedMs).toBeGreaterThan(0);
    const arriving = track(await connectPeer(id, "Arriving"));
    await settle();
    expect(latestSession(arriving)?.timer).toEqual(latestSession(host)?.timer);
  });
  it("requires host approval for a locked-room request", async () => {
    const [host, id] = await createRoomPeer("Host");
    track(host);
    const editor = track(await connectPeer(id, "Editor"));
    host.send({ locked: true, type: "lock" });
    host.send({ enabled: true, type: "allow-knocking" });
    await settle();
    const browser = crypto.randomUUID();
    const knock = async (requestId?: string) =>
      (
        await fetch(`${SERVER_URL}/rooms/${id}/knock`, {
          body: JSON.stringify({ browser, id: requestId, name: "Guest" }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        })
      ).json() as Promise<{ id: string; status: string; token?: string }>;
    const pending = await knock();
    expect(pending.status).toBe("pending");
    editor.send({ approved: true, id: pending.id, type: "decide-knock" });
    await settle();
    expect((await knock(pending.id)).status).toBe("pending");
    expect(latestSession(editor)?.requests).toEqual([]);
    host.send({ approved: true, id: pending.id, type: "decide-knock" });
    await settle();
    const approved = await knock(pending.id);
    expect(approved.status).toBe("approved");
    expect(approved.token).toEqual(expect.any(String));
    const admitted = track(
      await connectPeer(id, "Approved guest", {
        browser,
        token: approved.token,
      })
    );
    expect(admitted.token()).toBe(approved.token);
  });
  it.each([-1, 0, 1.2, 86_400_001])(
    "rejects invalid timer duration %s",
    (durationMs) => {
      expect(
        parseClientMessage(
          JSON.stringify({
            action: "start",
            durationMs,
            mode: "countdown",
            type: "timer",
          })
        )
      ).toBeNull();
    }
  );
});
