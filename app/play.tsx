import { useEffect, useRef, useState } from "react";
import { View, Share, Platform } from "react-native";
import * as Linking from "expo-linking";
import QRCode from "react-native-qrcode-svg";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Page, Label, Body, Btn, Icon, s, home } from "../src/ui";
import { useSession, progress } from "../src/session";
import { act } from "../src/rooms";
import { distance } from "../src/engine";
import { usePosition } from "../src/usePosition";
import BoardMap from "../src/BoardMap";
import { Challenge } from "../src/Challenge";
import { puzzleFor } from "../src/puzzles";
export default function Play() {
  const { room, id, online, clear, record } = useSession(),
    [panel, setPanel] = useState("map"),
    [selected, select] = useState<number>(),
    [gps, enable] = useState(false),
    [error, err] = useState(""),
    [notice, note] = useState(""),
    [busy, wait] = useState(false),
    [now, tick] = useState(Date.now()),
    [expanded, expand] = useState(true),
    lock = useRef(false);
  const { fix, message } = usePosition(
    gps && panel === "map" && room?.phase === "playing",
  );
  const code = room?.code,
    phase = room?.phase,
    done = room ? progress(room, id) : [],
    won = !!room && done.includes(room.board.quests.at(-1)!.id);
  useEffect(() => {
    if (won && code) record(code);
  }, [won, code, record]);
  useEffect(() => {
    if (!online || !code || phase === "finished") return;
    let mounted = true;
    const timer = setInterval(async () => {
      if (lock.current) return;
      lock.current = true;
      try {
        await act("sync");
        if (mounted) err("");
      } catch {
        if (mounted) err("Connection interrupted. Reconnecting…");
      } finally {
        lock.current = false;
      }
    }, 3500);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [online, code, phase]);
  useEffect(() => {
    if (phase !== "playing") return;
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, [phase]);
  async function task(f: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    err("");
    try {
      await f();
    } catch (e) {
      err(e instanceof Error ? e.message : String(e));
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  if (!room)
    return (
      <Page title="No active hunt" back={home}>
        <Btn label="Return home" onPress={home} />
      </Page>
    );
  const { board } = room,
    me = room.players.find((p) => p.id === id),
    last = board.quests.at(-1)!,
    q =
      board.quests.find((q) => q.id === selected) ??
      board.quests.find((q) => !done.includes(q.id)) ??
      last;
  const final = q.id === last.id,
    locked = final && done.length < board.quests.length - 1;
  const nearby =
    fix &&
    now - fix.timestamp < 25000 &&
    fix.coords.accuracy != null &&
    fix.coords.accuracy <= 25 &&
    distance({ lat: fix.coords.latitude, lon: fix.coords.longitude }, q) <= 45;
  const invite =
    Platform.OS === "web" && typeof window !== "undefined"
      ? window.location.origin + (process.env.EXPO_BASE_URL || "") + "/?invite=" + code
      : Linking.createURL("/", { queryParams: { invite: code } });
  const left = Math.max(
      0,
      Math.ceil((room.started + board.minutes * 60000 - now) / 60000),
    ),
    items = board.quests.filter((q) => done.includes(q.id)),
    keys = items.filter((q) => q.reward === "Virtual key").length;
  if (panel === "exit")
    return (
      <Page title="Leave this hunt?" back={() => setPanel("map")}>
        <Body>
          Your device will forget this session. Online players can use their
          room code to reconnect.
        </Body>
        <Btn
          label="Leave game"
          onPress={() => {
            clear();
            home();
          }}
        />
        <Btn alt label="Keep playing" onPress={() => setPanel("map")} />
      </Page>
    );
  if (won || phase === "finished")
    return (
      <Page title="Treasure recovered">
        <Animated.View entering={FadeInDown} style={s.panel}>
          <Icon n="award" size={64} />
          <Label>EXPEDITION RESULTS</Label>
          <Body>
            {done.length} discoveries ·{" "}
            {done.length * 100 + (me?.bonus ? 50 : 0)} points
          </Body>
          <Body>
            Shard cipher ·{" "}
            {me?.bonus ? "Solved (+50)" : "Optional objective unclaimed"}
          </Body>
        </Animated.View>
        {room.players.map((p) => (
          <Body key={p.id}>
            {p.name} · {p.found.length * 100 + (p.bonus ? 50 : 0)} personal
            points
          </Body>
        ))}
        <Btn
          label="Finish expedition"
          onPress={() => {
            clear();
            home();
          }}
        />
      </Page>
    );
  if (phase === "lobby")
    return (
      <Page title="Base camp" back={home}>
        <Label>{online ? "PRIVATE ROOM" : "LOCAL TESTING · ONE DEVICE"}</Label>
        <Body>
          {board.competitive ? "Individual collections" : "Shared collection"} ·{" "}
          {board.quests.length} stops
        </Body>
        {online && (
          <>
            <Body>Room code · {code}</Body>
            <View
              style={{
                alignSelf: "center",
                padding: 12,
                backgroundColor: "white",
              }}
            >
              <QRCode value={invite} size={128} />
            </View>
            <Btn
              alt
              label="Share invitation"
              onPress={() =>
                task(async () => {
                  await Share.share({ message: invite });
                })
              }
            />
          </>
        )}
        {room.players.map((p) => (
          <View key={p.id} style={s.spread}>
            <View style={s.row}>
              <Icon n="user" />
              <Body>
                {p.name}
                {p.id === room.host ? " · Host" : ""}
              </Body>
            </View>
            <Label>{p.ready ? "READY" : "WAITING"}</Label>
          </View>
        ))}
        <Btn
          alt
          label={me?.ready ? "Mark unready" : "Ready up"}
          disabled={busy}
          onPress={() => task(() => act("ready"))}
        />
        {id === room.host && (
          <Btn
            label="Start hunt"
            disabled={busy || !room.players.every((p) => p.ready)}
            onPress={() => task(() => act("start"))}
          />
        )}
        <Btn alt label="Leave lobby" onPress={() => setPanel("exit")} />
        {error && <Body>{error}</Body>}
      </Page>
    );
  if (panel === "pause")
    return (
      <Page title="Taking a break" back={() => setPanel("map")}>
        <Body>
          Location checks are paused on this device. Your team can keep playing.
          The session timer is a guide and carries no penalty.
        </Body>
        <Btn label="Resume hunt" onPress={() => setPanel("map")} />
        <Btn alt label="Exit hunt" onPress={() => setPanel("exit")} />
      </Page>
    );
  if (panel === "bonus")
    return (
      <Page title="Shard cipher" back={() => setPanel("inventory")}>
        <Challenge
          p={{
            title: "Compass shard",
            prompt:
              "Decode 4 · 1 · 23 · 14 using the clue in your mystery box.",
            options: ["Dawn", "Dusk", "East"],
            answer: ["Dawn"],
          }}
          busy={busy}
          award={() =>
            task(async () => {
              await act("bonus");
              setPanel("inventory");
            })
          }
        />
        {error && <Body>{error}</Body>}
      </Page>
    );
  if (panel === "inventory")
    return (
      <Page title="Field inventory" back={() => setPanel("map")}>
        <Label>
          {keys} KEYS / {done.length * 100 + (me?.bonus ? 50 : 0)} POINTS
        </Label>
        {items.length ? (
          items.map((i) => (
            <View style={s.panel} key={i.id}>
              <Icon n={i.reward === "Virtual key" ? "key" : "gift"} />
              <Body>
                {i.reward === "Mystery box"
                  ? "Mystery box · compass shard"
                  : i.reward}
              </Body>
              <Body dim>{i.name}</Body>
              {i.reward === "Mystery box" && (
                <Body dim>
                  Clue slip · Each number marks a letter’s position in the
                  alphabet. A is 1.
                </Body>
              )}
            </View>
          ))
        ) : (
          <Body dim>Your first solved checkpoint will appear here.</Body>
        )}
        {items.some((i) => i.reward === "Mystery box") &&
          (me?.bonus ? (
            <Label>SHARD CIPHER · +50 POINTS</Label>
          ) : (
            <Btn
              label="Bonus · decode the compass shard"
              onPress={() => setPanel("bonus")}
            />
          ))}
      </Page>
    );
  if (panel === "challenge" || panel === "alternative")
    return (
      <Page title={q.name} back={() => setPanel("map")}>
        <Label>
          {panel === "alternative"
            ? "SAFE-STOP ALTERNATIVE"
            : "CHECKPOINT CHALLENGE"}
        </Label>
        <Challenge
          key={q.id + panel}
          p={puzzleFor(
            (q.puzzle + (panel === "alternative" ? 1 : 0)) % 6,
            q.id,
            board.seed,
          )}
          busy={busy}
          award={() =>
            task(async () => {
              await act("collect", q.id);
              note(q.reward + " collected");
              select(undefined);
              setPanel("map");
            })
          }
        />
        {error && <Body>{error}</Body>}
      </Page>
    );
  return (
    <Page title="Live hunt">
      <View style={s.spread}>
        <Label>
          {done.length}/{board.quests.length} FOUND · {keys} KEYS
        </Label>
        <Body dim>{left ? left + " min left" : "Extra time"}</Body>
      </View>
      <View style={{ height: 350, borderRadius: 16, overflow: "hidden" }}>
        <BoardMap
          center={board.center}
          radius={board.radius}
          markers={board.quests.map((p) => ({
            ...p,
            done: done.includes(p.id),
          }))}
          player={
            fix
              ? { lat: fix.coords.latitude, lon: fix.coords.longitude }
              : undefined
          }
          onMarker={select}
        />
      </View>
      {notice && (
        <Animated.View entering={FadeInDown}>
          <Label>{notice.toUpperCase()}</Label>
        </Animated.View>
      )}
      <Btn
        alt
        label={expanded ? "Hide objective" : "Show objective"}
        onPress={() => expand(!expanded)}
      />
      {expanded && (
        <View style={s.panel}>
          <Label>{final ? "FINAL CHEST" : "CURRENT OBJECTIVE"}</Label>
          <Body>{q.name}</Body>
          {done.includes(q.id) ? (
            <Body dim>Collected</Body>
          ) : locked ? (
            <Body dim>Collect the other discoveries to unlock the chest.</Body>
          ) : (
            <>
              <Body dim>
                {message ||
                  (nearby
                    ? "Checkpoint in range."
                    : gps
                      ? "Waiting for an accurate fix within 45 m."
                      : "Enable GPS to check your distance.")}
              </Body>
              {!gps && (
                <Btn alt label="Enable location" onPress={() => enable(true)} />
              )}
              <Btn
                label="Open challenge"
                disabled={!nearby}
                onPress={() => {
                  select(q.id);
                  setPanel("challenge");
                }}
              />
              <Btn
                alt
                label="Skip this location · alternative puzzle"
                onPress={() => {
                  select(q.id);
                  setPanel("alternative");
                }}
              />
            </>
          )}
        </View>
      )}
      <Btn alt label="Inventory" onPress={() => setPanel("inventory")} />
      <Btn alt label="Pause / exit" onPress={() => setPanel("pause")} />
      {error && <Body>{error}</Body>}
    </Page>
  );
}
