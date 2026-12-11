import test from "node:test";
import assert from "node:assert/strict";
import { generate, inside, type Area } from "../src/engine.ts";
function fixture(): Area {
  const a: Area = { nodes: {}, graph: {}, stops: [] };
  for (let i = 0; i < 8; i++) {
    const p = { lat: 0, lon: i * 0.0006 };
    a.nodes[i] = p;
    a.graph[i] = [i - 1, i + 1].filter((n) => n >= 0 && n < 8);
    a.stops.push({
      ...p,
      id: i,
      node: i,
      name: "Fixture " + i,
      kind: "artwork",
    });
  }
  return a;
}
test("replays the seed and respects session budget", () => {
  const a = fixture();
  const r = generate(a, 23, 30);
  assert.deepEqual(r, generate(a, 23, 30));
  assert.ok(r.minutes <= 30);
  assert.equal(r.quests.at(-1)?.reward, "Treasure chest");
  assert.equal(new Set(r.quests.map((x) => x.id)).size, r.quests.length);
});
test("insufficient connected stops fail explicitly", () => {
  const a = fixture();
  a.graph = {};
  assert.throws(() => generate(a, 1, 30), /Too few/);
});
test("different seeds vary the board", () => {
  assert.notDeepEqual(generate(fixture(), 1, 30), generate(fixture(), 80, 30));
});
test("point in park polygon", () => {
  const ring = [
    { lat: 0, lon: 0 },
    { lat: 1, lon: 0 },
    { lat: 1, lon: 1 },
    { lat: 0, lon: 1 },
  ];
  assert.ok(inside({ lat: 0.1, lon: 0.3 }, ring));
  assert.ok(!inside({ lat: 2, lon: 0.3 }, ring));
});
import { readFileSync } from "node:fs";
import { filterMap } from "../src/filter.ts";
test("the attributed starter park generates a playable hunt for every tested seed", () => {
  const area: Area = JSON.parse(readFileSync("src/starter.json", "utf8"));
  for (let seed = 0; seed < 20; seed++)
    for (const minutes of [15, 30, 45, 60]) {
      const board = generate(area, seed, minutes);
      assert.ok(board.quests.length >= 3);
      assert.ok(board.minutes <= minutes);
      assert.ok(board.quests.some((q) => q.reward === "Virtual key"));
    }
});
test("a disconnected or private path cannot supply an approach", () => {
  const nodes = [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
    [0, 0],
    [0, 0.001],
    [0, 0.0005],
  ].map(([lat, lon], i) => ({
    id: i + 1,
    lat,
    lon,
    type: "node",
    tags: i === 6 ? { amenity: "fountain" } : undefined,
  }));
  const way = (id: number, ns: number[], tags: Record<string, string>) => ({
    id,
    type: "way",
    lat: 0,
    lon: 0,
    nodes: ns,
    tags,
  });
  const park = way(20, [1, 2, 3, 4, 1], { leisure: "park" }),
    privatePath = way(21, [5, 7, 6], { highway: "footway", access: "private" });
  assert.equal(
    filterMap([...nodes, park, privatePath], { lat: 0, lon: 0 }, 300).stops
      .length,
    0,
  );
  assert.equal(
    filterMap(
      [...nodes, park, { ...privatePath, tags: { highway: "footway" } }],
      { lat: 0, lon: 0 },
      300,
    ).stops.length,
    1,
  );
});
