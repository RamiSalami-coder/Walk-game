import { useEffect, useRef } from "react";
import { documentFor, receive, type MapProps } from "./map-document";
import { useMapDocument } from "./useMapDocument";
export default function BoardMap(props: MapProps) {
  const frame = useRef<HTMLIFrameElement>(null),
    html = useMapDocument(props, documentFor);
  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow) receive(e.data, props);
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [props]);
  return (
    <iframe
      title="Quest map"
      ref={frame}
      sandbox="allow-scripts allow-popups"
      srcDoc={html}
      style={{ width: "100%", height: "100%", border: 0 }}
    />
  );
}
