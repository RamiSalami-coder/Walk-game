import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Point, Quest } from "./engine";
export type Board = {
  center: Point;
  radius: number;
  quests: Quest[];
  seed: number;
  minutes: number;
  estimate: number;
  capacity: number;
  competitive: boolean;
};
export type Player = {
  id: string;
  name: string;
  ready: boolean;
  found: number[];
  bonus?: boolean;
};
export type Room = {
  code: string;
  board: Board;
  host: string;
  players: Player[];
  phase: "lobby" | "playing" | "finished";
  started: number;
};
export function progress(room: Room, id: string) {
  return [
    ...new Set(
      room.players
        .filter((p) => !room.board.competitive || p.id === id)
        .flatMap((p) => p.found),
    ),
  ];
}
type State = {
  room: Room | null;
  id: string;
  online: boolean;
  wins: number;
  lastWin: string;
  setSession: (r: Room, id: string, online: boolean) => void;
  clear: () => void;
  record: (key: string) => void;
};
export const useSession = create<State>()(
  persist(
    (set) => ({
      room: null,
      id: "local",
      online: false,
      wins: 0,
      lastWin: "",
      setSession: (room, id, online) => set({ room, id, online }),
      clear: () => set({ room: null }),
      record: (key) =>
        set((s) =>
          s.lastWin === key ? {} : { wins: s.wins + 1, lastWin: key },
        ),
    }),
    {
      name: "fieldquest-session-v1",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
