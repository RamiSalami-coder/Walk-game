import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import * as Location from "expo-location";
import { Page, Label, Body, Btn, Field, Choices, home, s } from "../src/ui";
import BoardMap from "../src/BoardMap";
import { search, survey, starterCenter } from "../src/geography";
import { generate, type Point, type Area } from "../src/engine";
import { createRoom, connected } from "../src/rooms";
import type { Board } from "../src/session";
import { modes } from "../src/catalog";
const initial = starterCenter;
export default function Create() {
  const [step, go] = useState(0),
    [center, pin] = useState(initial),
    [radius, setR] = useState(300),
    [query, setQ] = useState(""),
    [hits, list] = useState<(Point & { name: string })[]>([]),
    [minutes, time] = useState(30),
    [capacity, cap] = useState(4),
    [mode, settings] = useState("Cooperative"),
    [busy, wait] = useState(""),
    [error, err] = useState(""),
    [board, setBoard] = useState<Board>(),
    [area, setArea] = useState<Area>();
  async function run(label: string, f: () => Promise<void>) {
    wait(label);
    err("");
    try {
      await f();
    } catch (e) {
      err(e instanceof Error ? e.message : String(e));
    } finally {
      wait("");
    }
  }
  function build(a: Area) {
    const seed = Math.floor(Math.random() * 2147483647),
      result = generate(a, seed, minutes);
    setBoard({
      center,
      radius,
      minutes,
      capacity,
      competitive: mode === "Competitive",
      seed,
      estimate: result.minutes,
      quests: result.quests,
    });
    go(3);
  }
  return (
    <Page
      title={
        [
          "Choose your park",
          "Choose a mode",
          "Set up the hunt",
          "Review the trail",
        ][step]
      }
      back={() => {
        if (!busy) {
          err("");
          if (step) go(step - 1);
          else home();
        }
      }}
    >
      <Label>CREATE GAME / {step + 1} OF 4</Label>
      {step === 0 && (
        <>
          <Field
            placeholder="Search for a park"
            value={query}
            onChangeText={setQ}
          />
          <Btn
            alt
            label="Search parks"
            disabled={!!busy || query.trim().length < 2}
            onPress={() =>
              run("Searching…", async () => {
                const result = await search(query.trim());
                list(result);
                if (!result.length)
                  err("No places found. Try the park name and city.");
              })
            }
          />
          {hits.map((h) => (
            <Btn
              alt
              key={h.lat + "," + h.lon}
              label={h.name}
              onPress={() => {
                pin(h);
                list([]);
              }}
            />
          ))}
          <View style={{ height: 310, borderRadius: 16, overflow: "hidden" }}>
            <BoardMap center={center} radius={radius} selectable onPin={pin} />
          </View>
          <Body dim>
            Starts at Jardin du Luxembourg, Paris (saved map data). Tap the map
            to move the boundary. Choose its radius in meters.
          </Body>
          <Choices items={[300, 600, 900, 1200]} value={radius} set={setR} />
          <Btn
            alt
            label="Center on my location"
            disabled={!!busy}
            onPress={() =>
              run("Finding location…", async () => {
                if (
                  !(await Location.requestForegroundPermissionsAsync()).granted
                )
                  throw Error(
                    "Location permission declined. Tap the map instead.",
                  );
                const p = await Location.getCurrentPositionAsync();
                pin({
                  lat: Number(p.coords.latitude.toFixed(3)),
                  lon: Number(p.coords.longitude.toFixed(3)),
                });
              })
            }
          />
          <Btn label="Use this area" disabled={!!busy} onPress={() => go(1)} />
        </>
      )}
      {step === 1 && (
        <>
          <Label>PLAYABLE MODE</Label>
          <Body>{modes[0].name}</Body>
          <Body dim>
            Decode landmark puzzles, collect virtual items, then unlock the
            chest together.
          </Body>
          <Btn label="Choose Treasure Hunt" onPress={() => go(2)} />
        </>
      )}
      {step === 2 && (
        <>
          <Label>SESSION LENGTH · MINUTES</Label>
          <Choices items={[15, 30, 45, 60]} value={minutes} set={time} />
          <Label>PLAYER LIMIT</Label>
          <Choices items={[1, 2, 4, 6, 8]} value={capacity} set={cap} />
          <Label>PLAY STYLE</Label>
          <Choices
            items={["Cooperative", "Competitive"]}
            value={mode}
            set={settings}
          />
          <Body dim>
            {connected
              ? "Private invitation room"
              : "Local testing · one device"}
          </Body>
          <Btn
            label="Generate trail"
            disabled={!!busy}
            onPress={() =>
              run("Reading public landmarks and paths…", async () => {
                const a = await survey(center, radius);
                setArea(a);
                build(a);
              })
            }
          />
        </>
      )}
      {step === 3 && board && (
        <>
          <View style={{ height: 285 }}>
            <BoardMap center={center} radius={radius} markers={board.quests} />
          </View>
          <Label>
            {board.quests.length} STOPS / ABOUT {board.estimate} MIN
          </Label>
          <Body dim>
            Review each stop and its approach. Use marked public paths. Remove
            closed or unsuitable landmarks.
          </Body>
          {board.quests.map((q, i) => (
            <View key={q.id} style={s.panel}>
              <Body>
                {i + 1}. {q.name}
              </Body>
              <Body dim>{q.reward}</Body>
              {board.quests.length > 3 && (
                <Btn
                  alt
                  label="Remove stop"
                  onPress={() =>
                    setBoard({
                      ...board,
                      estimate: Math.max(1, board.estimate - 2),
                      quests: board.quests
                        .filter((x) => x.id !== q.id)
                        .map((stop, j) => ({
                          ...stop,
                          reward:
                            j === board.quests.length - 2
                              ? "Treasure chest"
                              : j % 2
                                ? "Mystery box"
                                : "Virtual key",
                        })),
                    })
                  }
                />
              )}
            </View>
          ))}
          <Btn alt label="Choose a different area" onPress={() => go(0)} />
          <Btn
            alt
            label="Generate another trail"
            onPress={() => area && build(area)}
          />
          <Btn
            label="Approve trail & enter lobby"
            disabled={!!busy}
            onPress={() =>
              run("Opening room…", async () => {
                await createRoom(board);
                router.replace("/play");
              })
            }
          />
        </>
      )}
      {busy && <Body>{busy}</Body>}
      {error && <Body>{error}</Body>}
    </Page>
  );
}
