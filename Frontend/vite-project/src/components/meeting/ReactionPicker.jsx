import { useState } from "react";
import Popover from "@mui/material/Popover";
import AddReactionOutlinedIcon from "@mui/icons-material/AddReactionOutlined";
import ControlButton from "./ControlButton";
import { REACTIONS } from "../../lib/meetingClient";
import styles from "../../styles/VideoComponent.module.css";

const NAMES = {
  "👍": "Thumbs up",
  "👏": "Clap",
  "❤️": "Heart",
  "😂": "Laugh",
  "😮": "Wow",
  "🎉": "Celebrate",
};

// Row of emoji buttons, shared by the popover and the phone menu.
export function ReactionRow({ onPick }) {
  return (
    <div className={styles.reactionRow} role="group" aria-label="Reactions">
      {REACTIONS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          className={styles.reactionButton}
          aria-label={`React with ${NAMES[emoji] || emoji}`}
          onClick={() => onPick(emoji)}
        >
          <span aria-hidden="true">{emoji}</span>
        </button>
      ))}
    </div>
  );
}

export default function ReactionPicker({ onPick, size }) {
  const [anchor, setAnchor] = useState(null);

  return (
    <>
      <ControlButton
        label="Send a reaction"
        variant={anchor ? "active" : "default"}
        onClick={(event) => setAnchor(event.currentTarget)}
        size={size}
      >
        <AddReactionOutlinedIcon />
      </ControlButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        transformOrigin={{ vertical: "bottom", horizontal: "center" }}
        slotProps={{
          paper: {
            sx: {
              mt: -1.5,
              p: 0.75,
              borderRadius: 999,
              bgcolor: "#1F2335",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            },
          },
        }}
      >
        <ReactionRow onPick={onPick} />
      </Popover>
    </>
  );
}
