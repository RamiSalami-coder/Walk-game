import { WebView } from "react-native-webview";
import { documentFor, receive, type MapProps } from "./map-document";
import { useMapDocument } from "./useMapDocument";
export default function BoardMap(props: MapProps) {
  const html = useMapDocument(props, documentFor);
  return (
    <WebView
      originWhitelist={["*"]}
      source={{ html }}
      onMessage={(e) => {
        try {
          receive(JSON.parse(e.nativeEvent.data), props);
        } catch {
          /* Ignore malformed messages. */
        }
      }}
    />
  );
}
