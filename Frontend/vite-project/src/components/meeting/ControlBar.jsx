import { useState } from "react";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import BackHandOutlinedIcon from "@mui/icons-material/BackHandOutlined";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import LinkIcon from "@mui/icons-material/Link";
import CallEndIcon from "@mui/icons-material/CallEnd";
import ControlButton from "./ControlButton";
import ReactionPicker, { ReactionRow } from "./ReactionPicker";
import styles from "../../styles/VideoComponent.module.css";

export default function ControlBar({
  room,
  panel,
  unread,
  onTogglePanel,
  onInvite,
  onLeave,
  compact = false,
}) {
  const size = compact ? 44 : 48;
  const [moreAnchor, setMoreAnchor] = useState(null);
  const closeMore = () => setMoreAnchor(null);

  const shareButton = room.canShareScreen && (
    <ControlButton
      label={room.screenOn ? "Stop sharing" : "Share screen"}
      variant={room.screenOn ? "active" : "default"}
      pressed={room.screenOn}
      onClick={room.toggleScreen}
      size={size}
    >
      {room.screenOn ? <StopScreenShareIcon /> : <ScreenShareIcon />}
    </ControlButton>
  );

  return (
    <div className={styles.controlBar} role="toolbar" aria-label="Call controls">
      <ControlButton
        label={room.audioOn ? "Mute microphone" : "Unmute microphone"}
        shortcut="M"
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
        shortcut={room.screenOn ? "" : "V"}
        variant={room.videoOn ? "default" : "off"}
        pressed={!room.videoOn}
        onClick={room.toggleVideo}
        disabled={room.screenOn}
        size={size}
      >
        {room.videoOn ? <VideocamIcon /> : <VideocamOffIcon />}
      </ControlButton>

      {!compact && shareButton}

      <ControlButton
        label={room.handRaised ? "Lower hand" : "Raise hand"}
        shortcut="H"
        variant={room.handRaised ? "active" : "default"}
        pressed={room.handRaised}
        onClick={room.toggleHand}
        size={size}
      >
        <BackHandOutlinedIcon />
      </ControlButton>

      {!compact && <ReactionPicker onPick={room.sendReaction} size={size} />}

      <ControlButton
        label={panel === "chat" ? "Close chat" : "Open chat"}
        shortcut="C"
        variant={panel === "chat" ? "active" : "default"}
        pressed={panel === "chat"}
        onClick={() => onTogglePanel("chat")}
        badge={unread}
        size={size}
      >
        <ChatBubbleOutlineIcon />
      </ControlButton>

      {!compact && (
        <ControlButton
          label={panel === "people" ? "Hide participants" : "Show participants"}
          shortcut="P"
          variant={panel === "people" ? "active" : "default"}
          pressed={panel === "people"}
          onClick={() => onTogglePanel("people")}
          size={size}
        >
          <PeopleAltOutlinedIcon />
        </ControlButton>
      )}

      {compact && (
        <>
          <ControlButton
            label="More options"
            variant={moreAnchor ? "active" : "default"}
            onClick={(event) => setMoreAnchor(event.currentTarget)}
            size={size}
          >
            <MoreHorizIcon />
          </ControlButton>
          <Menu
            anchorEl={moreAnchor}
            open={Boolean(moreAnchor)}
            onClose={closeMore}
            anchorOrigin={{ vertical: "top", horizontal: "center" }}
            transformOrigin={{ vertical: "bottom", horizontal: "center" }}
            slotProps={{ paper: { sx: { mt: -1.5, minWidth: 240 } } }}
          >
            <li className={styles.menuReactions}>
              <ReactionRow
                onPick={(emoji) => {
                  room.sendReaction(emoji);
                  closeMore();
                }}
              />
            </li>
            <Divider component="li" />
            {room.canShareScreen && (
              <MenuItem
                onClick={() => {
                  closeMore();
                  room.toggleScreen();
                }}
              >
                <ListItemIcon>
                  {room.screenOn ? (
                    <StopScreenShareIcon fontSize="small" />
                  ) : (
                    <ScreenShareIcon fontSize="small" />
                  )}
                </ListItemIcon>
                {room.screenOn ? "Stop sharing" : "Share screen"}
              </MenuItem>
            )}
            <MenuItem
              onClick={() => {
                closeMore();
                onTogglePanel("people");
              }}
            >
              <ListItemIcon>
                <PeopleAltOutlinedIcon fontSize="small" />
              </ListItemIcon>
              {panel === "people" ? "Hide participants" : "Show participants"}
            </MenuItem>
            <MenuItem
              onClick={() => {
                closeMore();
                onInvite();
              }}
            >
              <ListItemIcon>
                <LinkIcon fontSize="small" />
              </ListItemIcon>
              Invite people
            </MenuItem>
          </Menu>
        </>
      )}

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
