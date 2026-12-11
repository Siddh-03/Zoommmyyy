import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import BackHandIcon from "@mui/icons-material/BackHand";
import LinkIcon from "@mui/icons-material/Link";
import { avatarColor, initialsOf } from "../../utils/person";
import styles from "../../styles/VideoComponent.module.css";

// null means the participant has not reported this state yet.
const known = (value) => value === true || value === false;

// Everyone in the call with their microphone, camera and hand state.
export default function PeoplePanel({ people, onClose, onInvite }) {
  // Raised hands first, so whoever is waiting to speak is easy to find.
  const sorted = [...people].sort(
    (a, b) => Number(Boolean(b.handRaised)) - Number(Boolean(a.handRaised))
  );

  return (
    <aside className={styles.panel} aria-label="Participants">
      <div className={styles.panelHeader}>
        <h2>
          Participants <span className={styles.panelCount}>{people.length}</span>
        </h2>
        <IconButton aria-label="Close participants" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </div>

      <ul className={styles.peopleList}>
        {sorted.map((person) => {
          const name = person.name || "Guest";
          return (
            <li key={person.id} className={styles.person}>
              <span
                className={styles.personAvatar}
                style={{ background: avatarColor(name) }}
                aria-hidden="true"
              >
                {initialsOf(name)}
              </span>
              <span className={styles.personName}>
                {name}
                {person.self && <span className={styles.personYou}> (you)</span>}
              </span>
              <span className={styles.personState}>
                {person.handRaised && (
                  <BackHandIcon
                    fontSize="small"
                    titleAccess="Hand raised"
                    className={styles.stateHand}
                  />
                )}
                {person.screenOn && (
                  <ScreenShareIcon
                    fontSize="small"
                    titleAccess="Presenting"
                    className={styles.stateHand}
                  />
                )}
                {known(person.audioOn) &&
                  (person.audioOn ? (
                    <MicIcon
                      fontSize="small"
                      titleAccess="Microphone on"
                      className={styles.stateOn}
                    />
                  ) : (
                    <MicOffIcon
                      fontSize="small"
                      titleAccess="Microphone off"
                      className={styles.stateOff}
                    />
                  ))}
                {known(person.videoOn) &&
                  (person.videoOn ? (
                    <VideocamIcon
                      fontSize="small"
                      titleAccess="Camera on"
                      className={styles.stateOn}
                    />
                  ) : (
                    <VideocamOffIcon
                      fontSize="small"
                      titleAccess="Camera off"
                      className={styles.stateOff}
                    />
                  ))}
              </span>
            </li>
          );
        })}
      </ul>

      <div className={styles.panelFooter}>
        <Button
          variant="outlined"
          color="inherit"
          fullWidth
          startIcon={<LinkIcon />}
          onClick={onInvite}
        >
          Copy invite link
        </Button>
      </div>
    </aside>
  );
}
