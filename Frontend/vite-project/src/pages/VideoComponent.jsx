import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";
import Tooltip from "@mui/material/Tooltip";
import useMediaQuery from "@mui/material/useMediaQuery";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import LinkIcon from "@mui/icons-material/Link";
import { BrandMark } from "../components/Brand";
import CallTimer from "../components/meeting/CallTimer";
import ChatPanel from "../components/meeting/ChatPanel";
import ControlBar from "../components/meeting/ControlBar";
import Lobby from "../components/meeting/Lobby";
import PeoplePanel from "../components/meeting/PeoplePanel";
import Tile from "../components/meeting/Tile";
import { useAuth } from "../context/auth";
import useMeetingRoom from "../hooks/useMeetingRoom";
import { shareInvite } from "../utils/invite";
import styles from "../styles/VideoComponent.module.css";

const columnsFor = (count, narrow) => {
  if (narrow) return count <= 2 ? 1 : 2;
  if (count <= 1) return 1;
  if (count <= 4) return 2;
  if (count <= 9) return 3;
  return 4;
};

const isTypingTarget = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

function MeetingRoom({ roomId }) {
  const navigate = useNavigate();
  const { user, addToHistory } = useAuth();
  const room = useMeetingRoom(roomId);
  const narrow = useMediaQuery("(max-width:700px)");

  const [panel, setPanel] = useState(null); // null | "chat" | "people"
  const [seenCount, setSeenCount] = useState(0);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${roomId} · Zoommmyyy`;
    return () => {
      document.title = previousTitle;
    };
  }, [roomId]);

  const chatOpen = panel === "chat";
  const messageCount = room.messages.length;
  const unread = chatOpen
    ? 0
    : room.messages.slice(seenCount).filter((message) => !message.mine).length;

  const togglePanel = useCallback(
    (name) => {
      // Opening or leaving the chat marks everything so far as read.
      setSeenCount(messageCount);
      setPanel((current) => (current === name ? null : name));
    },
    [messageCount]
  );

  const handleInvite = useCallback(async () => {
    const result = await shareInvite(roomId);
    if (result === "copied") setNotice("Invite link copied");
    if (result === "failed") {
      setNotice("Could not copy the link. Share the meeting code instead.");
    }
  }, [roomId]);

  // Keyboard shortcuts, active once the call is joined and never while typing.
  const shortcutsRef = useRef({});
  useEffect(() => {
    shortcutsRef.current = {
      m: room.toggleAudio,
      v: room.toggleVideo,
      h: room.toggleHand,
      c: () => togglePanel("chat"),
      p: () => togglePanel("people"),
    };
  });
  const inCall = room.phase === "joined";
  useEffect(() => {
    if (!inCall) return undefined;
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (isTypingTarget(event.target)) return;
      const action = shortcutsRef.current[event.key.toLowerCase()];
      if (action) {
        event.preventDefault();
        action();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inCall]);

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

  const noticeBar = (
    <Snackbar
      open={Boolean(notice)}
      autoHideDuration={3000}
      onClose={() => setNotice("")}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
      message={notice}
    />
  );

  if (!inCall) {
    return (
      <>
        <Lobby
          roomId={roomId}
          room={room}
          defaultName={user?.name}
          isGuest={!user}
          onJoin={handleJoin}
          onInvite={handleInvite}
        />
        {noticeBar}
      </>
    );
  }

  const reactionsFrom = (id) =>
    room.reactions.filter((reaction) => reaction.from === id);

  const selfTile = {
    id: "self",
    self: true,
    stream: room.localStream,
    name: room.name,
    audioOn: room.audioOn,
    videoOn: room.videoOn,
    screenOn: room.screenOn,
    handRaised: room.handRaised,
    reactions: reactionsFrom("self"),
  };
  const peerTiles = room.peers.map((peer) => ({
    ...peer,
    reactions: reactionsFrom(peer.id),
  }));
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
  const peopleOpen = panel === "people";

  return (
    <div className={styles.room}>
      <header className={styles.topBar}>
        <div className={styles.roomInfo}>
          <BrandMark size={28} />
          <span className={styles.roomCode} title="Meeting code">
            {roomId}
          </span>
          <CallTimer since={room.joinedAt} className={styles.timer} />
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
          <Tooltip title="Copy invite link">
            <button
              type="button"
              className={`${styles.chip} ${styles.chipButton} ${styles.hideOnPhone}`}
              onClick={handleInvite}
            >
              <LinkIcon fontSize="small" />
              Invite
            </button>
          </Tooltip>
          <Tooltip title={peopleOpen ? "Hide participants" : "Show participants"}>
            <button
              type="button"
              className={`${styles.chip} ${styles.chipButton} ${
                peopleOpen ? styles.chipActive : ""
              }`}
              onClick={() => togglePanel("people")}
              aria-pressed={peopleOpen}
              aria-label={`${total} ${
                total === 1 ? "person" : "people"
              } in the call`}
            >
              <PeopleAltOutlinedIcon fontSize="small" />
              {total}
            </button>
          </Tooltip>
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
              <div className={styles.aloneAction}>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<LinkIcon />}
                  onClick={handleInvite}
                >
                  Copy invite link
                </Button>
              </div>
            </div>
          )}
        </main>

        {chatOpen && (
          <ChatPanel
            messages={room.messages}
            onSend={room.sendMessage}
            onClose={() => togglePanel("chat")}
            connected={connected}
          />
        )}
        {peopleOpen && (
          <PeoplePanel
            people={everyone}
            onClose={() => togglePanel("people")}
            onInvite={handleInvite}
          />
        )}
      </div>

      <footer className={styles.controls}>
        <ControlBar
          room={room}
          panel={panel}
          unread={unread}
          onTogglePanel={togglePanel}
          onInvite={handleInvite}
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
      {noticeBar}
    </div>
  );
}

export default function VideoComponent() {
  const { url } = useParams();
  // Keyed by room so switching rooms starts from a clean state.
  return <MeetingRoom key={url} roomId={url} />;
}
