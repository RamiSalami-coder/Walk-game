import { useEffect, useState } from "react";
export function usePosition(enabled: boolean) {
  const [fix, set] = useState<GeolocationPosition>(),
    [message, say] = useState("");
  useEffect(() => {
    let watch: number | undefined;
    function stop() {
      if (watch !== undefined) navigator.geolocation.clearWatch(watch);
      watch = undefined;
      set(undefined);
    }
    function refresh() {
      stop();
      say("");
      if (!enabled || document.hidden) return;
      if (!navigator.geolocation) {
        say("GPS unavailable. Use the safe-stop alternative.");
        return;
      }
      watch = navigator.geolocation.watchPosition(
        (p) => {
          set(p);
          say("");
        },
        (e) => {
          set(undefined);
          say(
            e.code === 1
              ? "Location permission declined. Use the safe-stop alternative."
              : "Waiting for a reliable location fix.",
          );
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
      );
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled]);
  return { fix, message };
}
