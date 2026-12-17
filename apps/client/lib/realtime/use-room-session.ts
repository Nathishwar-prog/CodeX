"use client";
import { useSyncExternalStore } from "react";
import { useRoomConnection } from "./room-context";

const noop = () => () => undefined;
const empty = () => null;
export const useRoomSession = () => {
  const room = useRoomConnection();
  return useSyncExternalStore(
    room?.subscribeSession ?? noop,
    room?.getSession ?? empty,
    empty
  );
};
