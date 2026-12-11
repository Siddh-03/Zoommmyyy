import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import useMediaQuery from "@mui/material/useMediaQuery";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import { BrandMark } from "../components/Brand";
import ChatPanel from "../components/meeting/ChatPanel";
import ControlBar from "../components/meeting/ControlBar";
import Lobby from "../components/meeting/Lobby";
import Tile from "../components/meeting/Tile";
import { useAuth } from "../context/auth";
import useMeetingRoom from "../hooks/useMeetingRoom";
import styles from "../styles/VideoComponent.module.css";

const columnsFor = (count, narrow) => {
  if (narrow) return count <= 2 ? 1 : 2;
  if (count <= 1) return 1;
  if (count <= 4) return 2;
  if (count <= 9) return 3;
  return 4;
};

function MeetingRoom({ roomId }) {
  const navigate = useNavigate();
  const { user, addToHistory } = useAuth();
  const room = useMeetingRoom(roomId);
  const narrow = useMediaQuery("(max-width:700px)");

  const [chatOpen, setChatOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(0);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${roomId} · Zoommmyyy`;
    return () => {
      document.title = previousTitle;
    };
  }, [roomId]);

  const unread = chatOpen
    ? 0
    : room.messages.slice(seenCount).filter((message) => !message.mine).length;

  const toggleChat = () => {
    setSeenCount(room.messages.length);
    setChatOpen((open) => !open);
  };

  const handleJoin = (name) => {
    room.join(name);
    addToHistory(roomId).catch((error) => {
      console.error("Failed to add meeting to history:", error);
    });
  };

  const handleLeave = () => {
    room.leave();
    navigate(user ? "/home" : "/");
  };

  if (room.phase === "lobby") {
    return (
      <Lobby
        roomId={roomId}
        room={room}
        defaultName={user?.name}
        isGuest={!user}
        onJoin={handleJoin}
      />
    );
  }

  const selfTile = {
    id: "self",
    self: true,
    stream: room.localStream,
    name: room.name,
    audioOn: room.audioOn,
    videoOn: room.videoOn,
    screenOn: room.screenOn,
  };
  const peerTiles = room.peers;
  const everyone = [...peerTiles, selfTile];
  const total = everyone.length;

  // A shared screen takes the stage. Otherwise two people get a one to one
  // view and larger groups an even grid.
  const presenter =
    peerTiles.find((tile) => tile.screenOn) ||
    (room.screenOn ? selfTile : null);

  let stage;
  if (presenter) {
    stage = (
      <div className={styles.spotlight}>
        <Tile {...presenter} key={presenter.id} />
        <div className={styles.strip}>
          {everyone
            .filter((tile) => tile !== presenter)
            .map((tile) => (
              <Tile {...tile} key={tile.id} />
            ))}
        </div>
      </div>
    );
  } else if (peerTiles.length === 1) {
    stage = (
      <div className={styles.duo}>
        <Tile {...peerTiles[0]} key={peerTiles[0].id} />
        <Tile {...selfTile} key="self" className={styles.pip} />
      </div>
    );
  } else {
    const columns = columnsFor(total, narrow);
    const rows = Math.ceil(total / columns);
    stage = (
      <div
        className={`${styles.grid} ${rows > 3 ? styles.gridScroll : ""}`}
        style={{ "--cols": columns }}
      >
        {everyone.map((tile) => (
          <Tile {...tile} key={tile.id} />
        ))}
      </div>
    );
  }

  const connected = room.connection === "connected";

  return (
    <div className={styles.room}>
      <header className={styles.topBar}>
        <div className={styles.roomInfo}>
          <BrandMark size={28} />
          <span className={styles.roomCode} title="Meeting code">
            {roomId}
          </span>
        </div>
        <div className={styles.topMeta}>
          {!connected && (
            <span
              className={`${styles.chip} ${styles.chipWarning}`}
              role="status"
            >
              <span className={styles.chipDot} aria-hidden="true" />
              {room.connection === "reconnecting"
                ? "Reconnecting…"
                : "Connecting…"}
            </span>
          )}
          <span
            className={styles.chip}
            aria-label={`${total} ${total === 1 ? "person" : "people"} in the call`}
          >
            <PeopleAltOutlinedIcon fontSize="small" />
            {total}
          </span>
        </div>
      </header>

      <div className={styles.body}>
        <main className={styles.stage}>
          {stage}
          {connected && peerTiles.length === 0 && (
            <div className={styles.aloneHint} role="status">
              <strong>You are the only one here</strong>
              <span>
                Share the code <code>{roomId}</code> so others can join.
              </span>
            </div>
          )}
        </main>

        {chatOpen && (
          <ChatPanel
            messages={room.messages}
            onSend={room.sendMessage}
            onClose={toggleChat}
            connected={connected}
          />
        )}
      </div>

      <footer className={styles.controls}>
        <ControlBar
          room={room}
          chatOpen={chatOpen}
          unread={unread}
          onToggleChat={toggleChat}
          onLeave={handleLeave}
          compact={narrow}
        />
      </footer>

      <Snackbar
        open={Boolean(room.mediaError)}
        autoHideDuration={7000}
        onClose={(event, reason) => {
          if (reason !== "clickaway") room.clearMediaError();
        }}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity="warning"
          variant="filled"
          onClose={room.clearMediaError}
        >
          {room.mediaError}
        </Alert>
      </Snackbar>
    </div>
  );
}

export default function VideoComponent() {
  const { url } = useParams();
  // Keyed by room so switching rooms starts from a clean state.
  return <MeetingRoom key={url} roomId={url} />;
}
