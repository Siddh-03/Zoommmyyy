import { useEffect, useRef } from "react";

// A <video> element bound to a MediaStream.
export default function StreamVideo({ stream, muted = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (element.srcObject !== stream) {
      element.srcObject = stream || null;
    }
    if (stream) {
      element.play().catch(() => {});
    }
  }, [stream]);

  return <video ref={ref} autoPlay playsInline muted={muted} />;
}
