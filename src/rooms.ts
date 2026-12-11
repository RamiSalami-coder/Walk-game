import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getRandomBytes } from "expo-crypto";
import { useSession, progress, type Board, type Room } from "./session";
const url = process.env.EXPO_PUBLIC_SUPABASE_URL,
  key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const client =
  url && key
    ? createClient(url, key, {
        auth: {
          storage: AsyncStorage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    : null;
export const connected = Boolean(client);
async function remote(action: string, code: string, payload: object = {}) {
  if (!client)
    throw Error("Online rooms require a configured Supabase project.");
  let {
    data: { session },
  } = await client.auth.getSession();
  if (!session) {
    const login = await client.auth.signInAnonymously();
    if (login.error) throw login.error;
    session = login.data.session;
  }
  if (!session) throw Error("Could not sign into the room.");
  const { data, error } = await client.rpc("quest_action", {
    action,
    invite: code,
    payload,
  });
  if (error) throw error;
  if (action === "sync" && useSession.getState().room?.code !== code) return;
  useSession.getState().setSession(data as Room, session.user.id, true);
}
export async function createRoom(board: Board) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
    code = Array.from(getRandomBytes(10), (b) => alphabet[b % 32]).join("");
  if (client) return remote("create", code, { board });
  useSession.getState().setSession(
    {
      code,
      board,
      host: "local",
      players: [{ id: "local", name: "Scout 1", found: [], ready: false }],
      phase: "lobby",
      started: 0,
    },
    "local",
    false,
  );
}
export const join = (code: string) => remote("join", code.trim().toUpperCase());
export async function act(
  action: "sync" | "ready" | "start" | "collect" | "bonus",
  stop?: number,
) {
  const { room, id, online, setSession } = useSession.getState();
  if (!room) return;
  if (online) return remote(action, room.code, { stop });
  const next: Room = JSON.parse(JSON.stringify(room)),
    p = next.players[0];
  if (action === "ready") p.ready = !p.ready;
  if (action === "start" && p.ready) {
    next.phase = "playing";
    next.started = Date.now();
  }
  if (
    action === "collect" &&
    stop !== undefined &&
    next.phase === "playing" &&
    !p.found.includes(stop)
  ) {
    const last = next.board.quests.at(-1)!.id;
    if (
      stop === last &&
      progress(next, id).length < next.board.quests.length - 1
    )
      throw Error("Complete the other stops first.");
    p.found.push(stop);
    if (stop === last) next.phase = "finished";
  }
  if (
    action === "bonus" &&
    next.phase === "playing" &&
    next.board.quests.some(
      (q) => q.reward === "Mystery box" && progress(next, id).includes(q.id),
    )
  )
    p.bonus = true;
  setSession(next, id, false);
}
