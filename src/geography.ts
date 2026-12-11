import { distance, type Area, type Point } from "./engine";
import { filterMap } from "./filter";
import starter from "./starter.json";
async function json(url: string, init?: RequestInit) {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 35000);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) throw Error("Map service is busy. Please retry.");
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}
export async function search(
  name: string,
): Promise<(Point & { name: string })[]> {
  const rows = await json(
    "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=" +
      encodeURIComponent(name),
  );
  return rows.map((r: { lat: string; lon: string; display_name: string }) => ({
    lat: Number(r.lat),
    lon: Number(r.lon),
    name: r.display_name,
  }));
}

export const starterCenter = { lat: 48.8469, lon: 2.3371 };
export async function survey(center: Point, radius: number): Promise<Area> {
  if (distance(center, starterCenter) < 1 && radius === 300) return starter;
  const dy = radius / 111000,
    dx = dy / Math.max(0.05, Math.cos((center.lat * Math.PI) / 180));
  const bbox = [
    center.lon - dx,
    center.lat - dy,
    center.lon + dx,
    center.lat + dy,
  ].join(",");
  const data = await json(
    "https://api.openstreetmap.org/api/0.6/map.json?bbox=" + bbox,
  );
  if (!Array.isArray(data.elements))
    throw Error("Incomplete map response. Try a smaller area.");
  return filterMap(data.elements, center, radius);
}
