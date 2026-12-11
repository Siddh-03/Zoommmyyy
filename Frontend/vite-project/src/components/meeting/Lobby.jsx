import { useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import TextField from "@mui/material/TextField";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import LinkIcon from "@mui/icons-material/Link";
import Brand from "../Brand";
import ControlButton from "./ControlButton";
import StreamVideo from "./StreamVideo";
import styles from "../../styles/VideoComponent.module.css";

// Pre-join screen: check camera and microphone, pick a name, then enter.
export default function Lobby({
  roomId,
  room,
  defaultName,
  isGuest,
  onJoin,
  onInvite,
}) {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState("");

  // The account name arrives asynchronously, so it is used until the field
  // has been edited.
  const value = touched ? name : name || defaultName || "";
  const hasPreview = Boolean(room.localStream) && room.videoOn;

  const submit = (event) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError("Enter the name others will see.");
      return;
    }
    onJoin(trimmed);
  };

  return (
    <div className={styles.lobby}>
      <header className={styles.lobbyHeader}>
        <Brand to={isGuest ? "/" : "/home"} />
      </header>

      <main className={styles.lobbyInner}>
        <div>
          <div className={styles.preview}>
            <StreamVideo stream={hasPreview ? room.localStream : null} muted />
            {!hasPreview && (
              <div className={styles.previewMessage} role="status">
                {room.preparing ? (
                  <>
                    <CircularProgress size={28} thickness={4} />
                    <span>Getting your camera and microphone ready…</span>
                  </>
                ) : (
                  <>
                    <VideocamOffIcon fontSize="large" />
                    <span>Your camera is off</span>
                  </>
                )}
              </div>
            )}
            <div className={styles.previewControls}>
              <ControlButton
                label={room.audioOn ? "Mute microphone" : "Unmute microphone"}
                variant={room.audioOn ? "default" : "off"}
                pressed={!room.audioOn}
                onClick={room.toggleAudio}
                disabled={room.preparing}
              >
                {room.audioOn ? <MicIcon /> : <MicOffIcon />}
              </ControlButton>
              <ControlButton
                label={room.videoOn ? "Turn camera off" : "Turn camera on"}
                variant={room.videoOn ? "default" : "off"}
                pressed={!room.videoOn}
                onClick={room.toggleVideo}
                disabled={room.preparing}
              >
                {room.videoOn ? <VideocamIcon /> : <VideocamOffIcon />}
              </ControlButton>
            </div>
          </div>

          {room.mediaError && (
            <Alert
              severity="warning"
              variant="outlined"
              className={styles.previewAlert}
            >
              {room.mediaError} You can still join and listen.
            </Alert>
          )}
        </div>

        <form className={styles.lobbyForm} onSubmit={submit} noValidate>
          <p className={styles.lobbyEyebrow}>Ready to join?</p>
          <h1 className={styles.lobbyTitle}>Check how you look and sound</h1>
          <div className={styles.lobbyCodeRow}>
            <span className={styles.lobbyCode} title="Meeting code">
              {roomId}
            </span>
            <Button
              type="button"
              size="small"
              color="inherit"
              startIcon={<LinkIcon />}
              onClick={onInvite}
              sx={{ color: "text.secondary" }}
            >
              Copy invite link
            </Button>
          </div>

          <TextField
            id="lobby-name"
            label="Your name"
            value={value}
            onChange={(event) => {
              setTouched(true);
              setName(event.target.value);
              setError("");
            }}
            error={Boolean(error)}
            helperText={error}
            fullWidth
            autoComplete="name"
            slotProps={{ htmlInput: { maxLength: 60 } }}
          />

          <Button type="submit" variant="contained" size="large" fullWidth>
            Join now
          </Button>

          <p className={styles.lobbyHint}>
            {isGuest
              ? "You are joining as a guest. Sign in if you want this meeting saved to your history."
              : "This meeting will be saved to your history."}
          </p>
        </form>
      </main>
    </div>
  );
}
