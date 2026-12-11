import { useMemo } from "react";
import type { MapProps } from "./map-document";
export function useMapDocument(props: MapProps, make: (p: MapProps) => string) {
  const data = JSON.stringify({
    center: props.center,
    radius: props.radius,
    markers: props.markers,
    player: props.player,
    selectable: props.selectable,
  });
  return useMemo(() => make(JSON.parse(data)), [data, make]);
}
