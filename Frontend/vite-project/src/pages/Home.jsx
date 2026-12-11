import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Divider,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import VideoCallIcon from "@mui/icons-material/VideoCall";
import LinkIcon from "@mui/icons-material/Link";
import MicNoneIcon from "@mui/icons-material/MicNone";
import HistoryIcon from "@mui/icons-material/History";
import AppHeader from "../components/AppHeader";
import { useAuth } from "../context/auth";
import {
  generateMeetingCode,
  meetingPath,
  normalizeMeetingCode,
} from "../utils/meetingCode";
import { formatWhen } from "../utils/dates";
import { firstNameOf } from "../utils/person";

const RECENT_LIMIT = 3;

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const TIPS = [
  {
    icon: <LinkIcon />,
    title: "One code per room",
    text: "Everyone who opens the same code lands in the same call.",
  },
  {
    icon: <MicNoneIcon />,
    title: "You check in first",
    text: "Camera and microphone are previewed before you enter.",
  },
  {
    icon: <HistoryIcon />,
    title: "Nothing gets lost",
    text: "Rooms you join are kept in your history.",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { user, getHistoryOfUser } = useAuth();

  const [meetingCode, setMeetingCode] = useState("");
  const [error, setError] = useState("");
  const [recent, setRecent] = useState(null); // null while loading

  useEffect(() => {
    let current = true;
    getHistoryOfUser()
      .then((history) => {
        if (current) setRecent(history.slice(0, RECENT_LIMIT));
      })
      .catch(() => {
        // The dashboard works without the list, so it is simply left out.
        if (current) setRecent([]);
      });
    return () => {
      current = false;
    };
  }, [getHistoryOfUser]);

  // The meeting is added to the history once the call is actually joined.
  const handleJoinVideoCall = (event) => {
    event.preventDefault();
    const code = normalizeMeetingCode(meetingCode);
    if (!code) {
      setError("Enter a meeting code or paste an invite link.");
      return;
    }
    navigate(meetingPath(code));
  };

  const startNewMeeting = () => {
    navigate(meetingPath(generateMeetingCode()));
  };

  const firstName = firstNameOf(user?.name);

  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <AppHeader />

      <Box
        component="main"
        sx={{
          width: "100%",
          maxWidth: 1160,
          mx: "auto",
          px: { xs: 2, sm: 3 },
          py: { xs: 4, md: 7 },
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(0, 1.1fr) minmax(0, 0.9fr)",
          },
          gap: { xs: 4, md: 8 },
          alignItems: "start",
        }}
      >
        <Box>
          <Typography
            variant="overline"
            color="primary"
            sx={{ display: "block", mb: 1 }}
          >
            Meetings
          </Typography>
          <Typography
            variant="h3"
            component="h1"
            sx={{ fontSize: { xs: "2rem", md: "2.75rem" }, mb: 1.5 }}
          >
            {greeting()}
            {firstName ? `, ${firstName}` : ""}.
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 480, mb: 4 }}>
            Start a room and invite people with a link, or join one with a
            code.
          </Typography>

          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, sm: 3 }, borderRadius: "20px", maxWidth: 520 }}
          >
            <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>
              Start a meeting
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Creates a new room with its own code and invite link.
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<VideoCallIcon />}
              onClick={startNewMeeting}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              New meeting
            </Button>

            <Divider sx={{ my: 3 }}>
              <Typography variant="body2" color="text.secondary">
                or join one
              </Typography>
            </Divider>

            <Stack
              component="form"
              onSubmit={handleJoinVideoCall}
              noValidate
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ alignItems: { sm: "flex-start" } }}
            >
              <TextField
                id="meeting-code"
                label="Meeting code or link"
                value={meetingCode}
                onChange={(event) => {
                  setMeetingCode(event.target.value);
                  setError("");
                }}
                error={Boolean(error)}
                helperText={error}
                fullWidth
                autoComplete="off"
                slotProps={{ htmlInput: { maxLength: 200 } }}
              />
              <Button
                type="submit"
                variant="outlined"
                color="inherit"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ minHeight: 56, flexShrink: 0 }}
              >
                Join
              </Button>
            </Stack>
          </Paper>
        </Box>

        <Box>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1.5,
            }}
          >
            <Typography variant="h6" component="h2">
              Recent meetings
            </Typography>
            <Button
              component={Link}
              to="/history"
              size="small"
              color="inherit"
              sx={{ color: "text.secondary" }}
            >
              View all
            </Button>
          </Stack>

          {recent === null && (
            <Stack spacing={1.25} aria-busy="true">
              {[0, 1, 2].map((item) => (
                <Skeleton
                  key={item}
                  variant="rounded"
                  height={68}
                  sx={{ borderRadius: "16px" }}
                />
              ))}
            </Stack>
          )}

          {recent !== null && recent.length === 0 && (
            <Paper
              variant="outlined"
              sx={{
                p: 3,
                borderRadius: "16px",
                borderStyle: "dashed",
                textAlign: "center",
              }}
            >
              <Box
                component="img"
                src="/logo3.png"
                alt=""
                sx={{
                  display: "block",
                  width: 150,
                  height: "auto",
                  mx: "auto",
                  mb: 2,
                  p: 1,
                  borderRadius: "16px",
                  bgcolor: "#FFFFFF",
                }}
              />
              <Typography sx={{ fontWeight: 700 }}>No meetings yet</Typography>
              <Typography variant="body2" color="text.secondary">
                Rooms you join will be listed here for a quick way back in.
              </Typography>
            </Paper>
          )}

          {recent !== null && recent.length > 0 && (
            <Stack component="ul" spacing={1.25} sx={{ m: 0, p: 0 }}>
              {recent.map((meeting) => (
                <Paper
                  key={meeting._id}
                  component="li"
                  variant="outlined"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    p: 1.5,
                    pl: 2,
                    borderRadius: "16px",
                    listStyle: "none",
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      noWrap
                      sx={{
                        fontFamily:
                          'ui-monospace, "Cascadia Code", Consolas, monospace',
                        fontWeight: 600,
                      }}
                    >
                      {meeting.meetingCode}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {formatWhen(meeting.date)}
                    </Typography>
                  </Box>
                  <Button
                    component={Link}
                    to={meetingPath(meeting.meetingCode)}
                    size="small"
                    variant="outlined"
                    color="inherit"
                    aria-label={`Rejoin ${meeting.meetingCode}`}
                  >
                    Rejoin
                  </Button>
                </Paper>
              ))}
            </Stack>
          )}
        </Box>
      </Box>

      <Box
        component="section"
        aria-label="Good to know"
        sx={{
          width: "100%",
          maxWidth: 1160,
          mx: "auto",
          px: { xs: 2, sm: 3 },
          pb: { xs: 5, md: 8 },
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
          gap: 2,
        }}
      >
        {TIPS.map((tip) => (
          <Stack
            key={tip.title}
            direction="row"
            spacing={2}
            sx={{
              p: 2.5,
              borderRadius: "18px",
              border: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <Box sx={{ color: "secondary.main", lineHeight: 0, pt: 0.25 }}>
              {tip.icon}
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700 }}>{tip.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {tip.text}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}
