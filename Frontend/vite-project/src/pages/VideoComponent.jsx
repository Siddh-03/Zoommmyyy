import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { TextField, Button, IconButton, Badge } from "@mui/material";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import CallEndIcon from "@mui/icons-material/CallEnd";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import ChatIcon from "@mui/icons-material/Chat";
import styles from "../styles/VideoComponent.module.css";
import { useAuth } from "../context/auth";
import useMeetingRoom from "../hooks/useMeetingRoom";

const Video = ({ stream, muted = false, className }) => {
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
  return (
    <video ref={ref} className={className} autoPlay playsInline muted={muted} />
  );
};

function MeetingRoom({ roomId }) {
  const navigate = useNavigate();
  const { user, addToHistory } = useAuth();
  const room = useMeetingRoom(roomId);

  const [username, setUsername] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [message, setMessage] = useState("");
  const [seenCount, setSeenCount] = useState(0);

  const displayName = nameTouched ? username : username || user?.name || "";

  const unread = showChat
    ? 0
    : room.messages.slice(seenCount).filter((msg) => !msg.mine).length;

  const connect = (event) => {
    event.preventDefault();
    const name = displayName.trim();
    if (!name) return;
    room.join(name);
    addToHistory(roomId).catch((error) => {
      console.error("Failed to add meeting to history:", error);
    });
  };

  const handleEndCall = () => {
    room.leave();
    navigate(user ? "/home" : "/");
  };

  const handleChat = () => {
    setSeenCount(room.messages.length);
    setShowChat((open) => !open);
  };

  const sendMessage = (event) => {
    event.preventDefault();
    if (room.sendMessage(message)) {
      setMessage("");
    }
  };

  if (room.phase === "lobby") {
    return (
      <form onSubmit={connect} style={{ padding: "1.5rem" }}>
        <h2>Enter into Lobby</h2>
        <div style={{ display: "flex", gap: "10px", marginBlock: "1rem" }}>
          <TextField
            id="lobby-name"
            label="Your name"
            variant="outlined"
            value={displayName}
            onChange={(e) => {
              setNameTouched(true);
              setUsername(e.target.value);
            }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!displayName.trim()}
          >
            Connect
          </Button>
        </div>
        {room.mediaError && <p role="alert">{room.mediaError}</p>}
        <div>
          <Video stream={room.localStream} muted />
        </div>
      </form>
    );
  }

  return (
    <div className={styles.meetVideoContainer}>
      {showChat && (
        <div className={styles.chatRoom}>
          <div className={styles.chatContainer}>
            <h1>Chat</h1>
            <div className={styles.chattingDisplay}>
              {room.messages.length > 0 ? (
                room.messages.map((msg) => (
                  <div key={msg.id} style={{ marginBottom: "20px" }}>
                    <p>
                      <strong>{msg.mine ? "You" : msg.sender}:</strong>
                    </p>
                    <p>{msg.text}</p>
                  </div>
                ))
              ) : (
                <p>No messages yet</p>
              )}
            </div>
            <form className={styles.chattingArea} onSubmit={sendMessage}>
              <TextField
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                id="chat-message"
                label="Enter Your Message"
                variant="outlined"
              />
              <Button type="submit" variant="contained">
                Send
              </Button>
            </form>
          </div>
        </div>
      )}
      <div className={styles.buttonContainer}>
        <IconButton
          sx={{ color: "white" }}
          onClick={room.toggleVideo}
          disabled={room.screenOn}
          aria-label={room.videoOn ? "Turn camera off" : "Turn camera on"}
        >
          {room.videoOn ? <VideocamIcon /> : <VideocamOffIcon />}
        </IconButton>
        <IconButton
          sx={{ color: "red" }}
          onClick={handleEndCall}
          aria-label="Leave call"
        >
          <CallEndIcon />
        </IconButton>
        <IconButton
          sx={{ color: "white" }}
          onClick={room.toggleAudio}
          aria-label={room.audioOn ? "Mute microphone" : "Unmute microphone"}
        >
          {room.audioOn ? <MicIcon /> : <MicOffIcon />}
        </IconButton>
        {room.canShareScreen && (
          <IconButton
            onClick={room.toggleScreen}
            sx={{ color: "white" }}
            aria-label={room.screenOn ? "Stop sharing" : "Share screen"}
          >
            {room.screenOn ? <StopScreenShareIcon /> : <ScreenShareIcon />}
          </IconButton>
        )}
        <Badge badgeContent={unread} max={999} color="secondary">
          <IconButton
            sx={{ color: "white" }}
            onClick={handleChat}
            aria-label="Toggle chat"
          >
            <ChatIcon />
          </IconButton>
        </Badge>
      </div>
      <Video className={styles.meetUserVideo} stream={room.localStream} muted />
      <div className={styles.conferenceView}>
        {room.peers.map((peer) => (
          <div className={styles.conferenceView} key={peer.id}>
            <Video stream={peer.stream} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function VideoComponent() {
  const { url } = useParams();
  // Keyed by room so switching rooms starts from a clean state.
  return <MeetingRoom key={url} roomId={url} />;
}
