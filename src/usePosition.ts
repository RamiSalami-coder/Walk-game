import { useEffect, useState } from "react";
import * as Location from "expo-location";
import { AppState } from "react-native";
export function usePosition(enabled: boolean) {
  const [fix, set] = useState<Location.LocationObject>(),
    [message, say] = useState(""),
    [active, setActive] = useState(true);
  useEffect(() => {
    const s = AppState.addEventListener("change", (v) =>
      setActive(v === "active"),
    );
    return () => s.remove();
  }, []);
  useEffect(() => {
    let open = true,
      watch: Location.LocationSubscription | undefined;
    set(undefined);
    say("");
    if (enabled && active)
      (async () => {
        try {
          if (!(await Location.requestForegroundPermissionsAsync()).granted)
            throw Error(
              "Location permission is off. Use the alternative puzzle at a safe spot.",
            );
          watch = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.High,
              distanceInterval: 2,
              timeInterval: 4000,
            },
            (p) => {
              if (open) set(p);
            },
          );
          if (!open) watch.remove();
        } catch (e) {
          if (open) say(e instanceof Error ? e.message : "GPS unavailable.");
        }
      })();
    return () => {
      open = false;
      watch?.remove();
    };
  }, [enabled, active]);
  return { fix, message };
}
