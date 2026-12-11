import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LinkIcon from "@mui/icons-material/Link";
import MicNoneIcon from "@mui/icons-material/MicNone";
import HistoryIcon from "@mui/icons-material/History";
import AppHeader from "../components/AppHeader";
import { useAuth } from "../context/auth";
import { meetingPath, normalizeMeetingCode } from "../utils/meetingCode";
import { firstNameOf } from "../utils/person";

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
  const { user } = useAuth();

  const [meetingCode, setMeetingCode] = useState("");
  const [error, setError] = useState("");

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
          py: { xs: 4, md: 8 },
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(0, 1.1fr) minmax(0, 0.9fr)",
          },
          gap: { xs: 4, md: 8 },
          alignItems: "center",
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
            Enter a code to join a call. If nobody is in that room yet, you
            will be the first one there.
          </Typography>

          <Paper
            component="form"
            onSubmit={handleJoinVideoCall}
            noValidate
            variant="outlined"
            sx={{ p: { xs: 2, sm: 3 }, borderRadius: "20px", maxWidth: 520 }}
          >
            <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
              Join a meeting
            </Typography>
            <Stack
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
                autoFocus
                autoComplete="off"
                slotProps={{ htmlInput: { maxLength: 200 } }}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ minHeight: 56, flexShrink: 0 }}
              >
                Join
              </Button>
            </Stack>
          </Paper>

          <Button
            component={Link}
            to="/history"
            color="inherit"
            startIcon={<HistoryIcon />}
            sx={{ mt: 2, color: "text.secondary" }}
          >
            See past meetings
          </Button>
        </Box>

        <Box>
          <Box
            sx={{
              p: { xs: 1.5, sm: 2.5 },
              borderRadius: "28px",
              bgcolor: "#FFFFFF",
              lineHeight: 0,
              maxWidth: { xs: 360, md: "none" },
              mx: "auto",
            }}
          >
            <Box
              component="img"
              src="/logo3.png"
              alt=""
              sx={{ display: "block", width: "100%", height: "auto" }}
            />
          </Box>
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
