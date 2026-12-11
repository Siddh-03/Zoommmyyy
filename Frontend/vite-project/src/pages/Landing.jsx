import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import ScreenShareOutlinedIcon from "@mui/icons-material/ScreenShareOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import BackHandOutlinedIcon from "@mui/icons-material/BackHandOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Brand from "../components/Brand";
import { useAuth } from "../context/auth";
import {
  generateMeetingCode,
  meetingPath,
  normalizeMeetingCode,
} from "../utils/meetingCode";
import styles from "../styles/Landing.module.css";

const FEATURES = [
  {
    icon: <VideocamOutlinedIcon />,
    title: "Face to face video",
    text: "Calls run peer to peer between browsers, so there is nothing to install for anyone.",
  },
  {
    icon: <ScreenShareOutlinedIcon />,
    title: "Screen sharing",
    text: "Present a window or your whole screen. Your microphone stays on while you share.",
  },
  {
    icon: <ChatBubbleOutlineIcon />,
    title: "In-call chat",
    text: "Drop a link or a quick note next to the conversation without interrupting it.",
  },
  {
    icon: <BackHandOutlinedIcon />,
    title: "Hands and reactions",
    text: "Raise a hand to speak next or send a quick reaction without unmuting.",
  },
];

const MOCK_PEOPLE = [
  { initials: "AK", name: "Aarav", speaking: true },
  { initials: "MS", name: "Meera" },
  { initials: "JR", name: "Jonas" },
  { initials: "SP", name: "You" },
];

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const joinWithCode = (event) => {
    event.preventDefault();
    const meetingCode = normalizeMeetingCode(code);
    if (!meetingCode) {
      setError("Enter the meeting code or link you were given.");
      return;
    }
    navigate(meetingPath(meetingCode));
  };

  const startGuestRoom = () => {
    navigate(meetingPath(generateMeetingCode()));
  };

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <header className={`${styles.container} ${styles.nav}`}>
          <Brand />
          <nav className={styles.navActions} aria-label="Account">
            {user ? (
              <Button component={Link} to="/home" variant="contained">
                Open dashboard
              </Button>
            ) : (
              <>
                <Button component={Link} to="/auth?mode=signin" color="inherit">
                  Sign in
                </Button>
                <Button
                  component={Link}
                  to="/auth?mode=signup"
                  variant="contained"
                >
                  <span className={styles.wideOnly}>Create account</span>
                  <span className={styles.narrowOnly}>Sign up</span>
                </Button>
              </>
            )}
          </nav>
        </header>

        <main className={`${styles.container} ${styles.heroInner}`}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              Runs in the browser, no download
            </p>
            <h1 className={styles.title}>
              <span className={styles.accent}>Connect</span> with the people
              who matter.
            </h1>
            <p className={styles.lede}>
              Zoommmyyy is video calling without the clutter. Share a code,
              check your camera, and you are talking.
            </p>

            <form className={styles.joinForm} onSubmit={joinWithCode} noValidate>
              <TextField
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setError("");
                }}
                label="Meeting code or link"
                error={Boolean(error)}
                helperText={error}
                autoComplete="off"
                slotProps={{ htmlInput: { maxLength: 200 } }}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ minHeight: 56 }}
              >
                Join
              </Button>
            </form>

            <div className={styles.heroLinks}>
              <span>No code yet?</span>
              <button
                type="button"
                className={styles.textButton}
                onClick={startGuestRoom}
              >
                Start a room as a guest
              </button>
            </div>
          </div>

          <div className={styles.mock} aria-hidden="true">
            <div className={styles.mockTop}>
              <span>team-sync</span>
              <span className={styles.mockLive}>4 in the call</span>
            </div>
            <div className={styles.mockGrid}>
              {MOCK_PEOPLE.map((person) => (
                <div
                  key={person.name}
                  className={`${styles.mockTile} ${
                    person.speaking ? styles.mockSpeaking : ""
                  }`}
                >
                  <span className={styles.mockAvatar}>{person.initials}</span>
                  <span className={styles.mockName}>{person.name}</span>
                </div>
              ))}
            </div>
            <div className={styles.mockBar}>
              <span className={styles.mockButton} />
              <span className={`${styles.mockButton} ${styles.mockButtonOff}`} />
              <span className={styles.mockButton} />
              <span className={styles.mockButton} />
              <span className={`${styles.mockButton} ${styles.mockButtonEnd}`} />
            </div>
          </div>
        </main>
      </div>

      <section className={`${styles.container} ${styles.section}`}>
        <h2 className={styles.sectionTitle}>Everything a call needs</h2>
        <p className={styles.sectionLede}>
          The essentials, done carefully, and nothing that gets in the way of
          the conversation.
        </p>
        <div className={styles.features}>
          {FEATURES.map((feature) => (
            <article key={feature.title} className={styles.feature}>
              <div className={styles.featureIcon} aria-hidden="true">
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        className={`${styles.container} ${styles.section}`}
        style={{ paddingTop: 0 }}
      >
        <h2 className={styles.sectionTitle}>In a call in three steps</h2>
        <p className={styles.sectionLede}>
          A room exists as soon as someone opens its code.
        </p>
        <ol className={styles.steps}>
          <li className={styles.step}>
            <h3>Pick a code</h3>
            <p>Use any code you like, or let a guest room choose one for you.</p>
          </li>
          <li className={styles.step}>
            <h3>Check yourself</h3>
            <p>See your camera and set your microphone before anyone sees you.</p>
          </li>
          <li className={styles.step}>
            <h3>Share and talk</h3>
            <p>Copy the invite link for the others. They join from any modern browser.</p>
          </li>
        </ol>
      </section>

      <section
        className={`${styles.container} ${styles.section}`}
        style={{ paddingTop: 0 }}
      >
        <div className={styles.cta}>
          <div>
            <h2>Keep your rooms in one place</h2>
            <p>A free account remembers every meeting you join.</p>
          </div>
          <Button
            component={Link}
            to={user ? "/home" : "/auth?mode=signup"}
            variant="contained"
            size="large"
          >
            {user ? "Open dashboard" : "Get started"}
          </Button>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerInner}`}>
          <span>© {new Date().getFullYear()} Zoommmyyy</span>
          <span>
            Built by{" "}
            <a
              href="https://github.com/Siddh-03"
              target="_blank"
              rel="noreferrer"
            >
              Siddharth
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
