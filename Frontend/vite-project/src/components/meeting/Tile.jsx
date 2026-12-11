import MicOffIcon from "@mui/icons-material/MicOff";
import BackHandIcon from "@mui/icons-material/BackHand";
import StreamVideo from "./StreamVideo";
import { avatarColor, initialsOf } from "../../utils/person";
import styles from "../../styles/VideoComponent.module.css";

const statusText = (connectionState) => {
  switch (connectionState) {
    case "new":
    case "connecting":
      return "Connecting…";
    case "disconnected":
    case "failed":
      return "Reconnecting…";
    default:
      return "";
  }
};

// One participant: their video, or their initials when the camera is off.
export default function Tile({
  stream,
  name,
  self = false,
  audioOn,
  videoOn,
  screenOn = false,
  handRaised = false,
  reactions = [],
  connectionState,
  className = "",
}) {
  const displayName = name || "Guest";
  const label = self ? `${displayName} (you)` : displayName;

  const hasVideoTrack =
    Boolean(stream) && stream.getVideoTracks().length > 0;
  // Remote peers report their camera state. Until they do, trust the track.
  const showVideo = hasVideoTrack && (self || screenOn || videoOn !== false);
  const status = self ? "" : statusText(connectionState);

  const classes = [
    styles.tile,
    showVideo ? "" : styles.tileNoVideo,
    screenOn ? styles.tileContain : "",
    self && !screenOn ? styles.mirrored : "",
    handRaised ? styles.tileHand : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <StreamVideo stream={stream} muted={self} />
      {!showVideo && (
        <div className={styles.avatarWrap}>
          <span
            className={styles.avatar}
            style={{ background: avatarColor(displayName) }}
            aria-hidden="true"
          >
            {initialsOf(displayName)}
          </span>
        </div>
      )}
      {status && <span className={styles.tileStatus}>{status}</span>}
      {handRaised && (
        <span className={styles.handBadge}>
          <BackHandIcon fontSize="inherit" />
          Hand raised
        </span>
      )}
      {reactions.length > 0 && (
        <div className={styles.reactions} aria-hidden="true">
          {reactions.map((reaction) => (
            <span key={reaction.id} className={styles.reaction}>
              {reaction.emoji}
            </span>
          ))}
        </div>
      )}
      <div className={styles.nameTag}>
        {audioOn === false && (
          <MicOffIcon titleAccess="Microphone off" fontSize="inherit" />
        )}
        <span className={styles.nameText}>{label}</span>
        {screenOn && <span className={styles.nameBadge}>Presenting</span>}
      </div>
    </div>
  );
}
