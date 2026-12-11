import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import CallEndIcon from "@mui/icons-material/CallEnd";
import ControlButton from "./ControlButton";
import styles from "../../styles/VideoComponent.module.css";

export default function ControlBar({
  room,
  chatOpen,
  unread,
  onToggleChat,
  onLeave,
  compact = false,
}) {
  const size = compact ? 44 : 48;

  return (
    <div className={styles.controlBar} role="toolbar" aria-label="Call controls">
      <ControlButton
        label={room.audioOn ? "Mute microphone" : "Unmute microphone"}
        variant={room.audioOn ? "default" : "off"}
        pressed={!room.audioOn}
        onClick={room.toggleAudio}
        size={size}
      >
        {room.audioOn ? <MicIcon /> : <MicOffIcon />}
      </ControlButton>

      <ControlButton
        label={
          room.screenOn
            ? "Camera is paused while you present"
            : room.videoOn
            ? "Turn camera off"
            : "Turn camera on"
        }
        variant={room.videoOn ? "default" : "off"}
        pressed={!room.videoOn}
        onClick={room.toggleVideo}
        disabled={room.screenOn}
        size={size}
      >
        {room.videoOn ? <VideocamIcon /> : <VideocamOffIcon />}
      </ControlButton>

      {room.canShareScreen && (
        <ControlButton
          label={room.screenOn ? "Stop sharing" : "Share screen"}
          variant={room.screenOn ? "active" : "default"}
          pressed={room.screenOn}
          onClick={room.toggleScreen}
          size={size}
        >
          {room.screenOn ? <StopScreenShareIcon /> : <ScreenShareIcon />}
        </ControlButton>
      )}

      <ControlButton
        label={chatOpen ? "Close chat" : "Open chat"}
        variant={chatOpen ? "active" : "default"}
        pressed={chatOpen}
        onClick={onToggleChat}
        badge={unread}
        size={size}
      >
        <ChatBubbleOutlineIcon />
      </ControlButton>

      <span className={styles.controlDivider} aria-hidden="true" />

      <ControlButton
        label="Leave call"
        variant="danger"
        onClick={onLeave}
        wide
        size={size}
      >
        <CallEndIcon />
      </ControlButton>
    </div>
  );
}
