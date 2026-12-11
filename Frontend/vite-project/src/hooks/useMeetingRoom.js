import { useEffect, useMemo, useRef, useState } from "react";
import { MeetingClient, initialMeetingState } from "../lib/meetingClient";

/**
 * React binding for MeetingClient. The client is created when the component
 * mounts and destroyed when it unmounts, so leaving the page by any route
 * (end call, back button, link) always hangs up and releases the devices.
 */
export default function useMeetingRoom(roomId) {
  const [state, setState] = useState(initialMeetingState);
  const clientRef = useRef(null);

  useEffect(() => {
    const client = new MeetingClient(roomId, setState);
    clientRef.current = client;
    client.prepare();

    return () => {
      client.destroy();
      clientRef.current = null;
    };
  }, [roomId]);

  const actions = useMemo(
    () => ({
      join: (name) => clientRef.current?.join(name),
      leave: () => clientRef.current?.destroy(),
      toggleAudio: () => clientRef.current?.toggleAudio(),
      toggleVideo: () => clientRef.current?.toggleVideo(),
      toggleScreen: () => clientRef.current?.toggleScreen(),
      toggleHand: () => clientRef.current?.toggleHand(),
      sendReaction: (emoji) => clientRef.current?.sendReaction(emoji),
      sendMessage: (text) => clientRef.current?.sendMessage(text) ?? false,
      clearMediaError: () => clientRef.current?.clearMediaError(),
    }),
    []
  );

  return { ...state, ...actions };
}
