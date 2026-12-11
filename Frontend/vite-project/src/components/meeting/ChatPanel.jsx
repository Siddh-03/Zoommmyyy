import { useEffect, useRef, useState } from "react";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import styles from "../../styles/VideoComponent.module.css";

const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});

export default function ChatPanel({ messages, onSend, onClose, connected }) {
  const [text, setText] = useState("");
  const listRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length]);

  const submit = (event) => {
    event.preventDefault();
    if (onSend(text)) setText("");
  };

  return (
    <aside className={styles.panel} aria-label="Meeting chat">
      <div className={styles.panelHeader}>
        <h2>Chat</h2>
        <IconButton aria-label="Close chat" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </div>

      <div
        className={styles.chatList}
        ref={listRef}
        role="log"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div className={styles.chatEmpty}>
            <ForumOutlinedIcon />
            No messages yet. Messages are only visible to people in the call
            and disappear when it ends.
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`${styles.message} ${
                message.mine ? styles.messageMine : ""
              }`}
            >
              <div className={styles.messageMeta}>
                {message.mine ? "You" : message.sender} ·{" "}
                {timeFormat.format(message.time)}
              </div>
              <div className={styles.bubble}>{message.text}</div>
            </div>
          ))
        )}
      </div>

      <form className={styles.chatForm} onSubmit={submit}>
        <TextField
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={connected ? "Write a message" : "Reconnecting…"}
          size="small"
          fullWidth
          autoFocus
          autoComplete="off"
          disabled={!connected}
          slotProps={{
            htmlInput: { "aria-label": "Message", maxLength: 2000 },
          }}
        />
        <IconButton
          type="submit"
          color="primary"
          aria-label="Send"
          disabled={!connected || text.trim() === ""}
        >
          <SendIcon />
        </IconButton>
      </form>
    </aside>
  );
}
