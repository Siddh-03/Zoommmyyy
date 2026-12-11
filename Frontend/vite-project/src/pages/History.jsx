import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import AppHeader from "../components/AppHeader";
import { useAuth } from "../context/auth";

const dateFormat = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});

const formatWhen = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return `${dateFormat.format(date)} · ${timeFormat.format(date)}`;
};

export default function History() {
  const { getHistoryOfUser } = useAuth();

  const [meetings, setMeetings] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  const loadHistory = useCallback(
    async (isCurrent = () => true) => {
      try {
        const history = await getHistoryOfUser();
        if (!isCurrent()) return;
        setMeetings(history);
        setStatus("ready");
      } catch (error) {
        console.error("Failed to fetch history:", error);
        if (isCurrent()) setStatus("error");
      }
    },
    [getHistoryOfUser]
  );

  useEffect(() => {
    let current = true;
    loadHistory(() => current);
    return () => {
      current = false;
    };
  }, [loadHistory]);

  const retry = () => {
    setStatus("loading");
    loadHistory();
  };

  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <AppHeader />

      <Box
        component="main"
        sx={{
          width: "100%",
          maxWidth: 820,
          mx: "auto",
          px: { xs: 2, sm: 3 },
          py: { xs: 4, md: 6 },
        }}
      >
        <Typography
          variant="overline"
          color="primary"
          sx={{ display: "block", mb: 1 }}
        >
          History
        </Typography>
        <Stack
          direction="row"
          sx={{
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 2,
            mb: 0.5,
          }}
        >
          <Typography
            variant="h3"
            component="h1"
            sx={{ fontSize: { xs: "1.9rem", md: "2.4rem" } }}
          >
            Past meetings
          </Typography>
          {status === "ready" && meetings.length > 0 && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {meetings.length} {meetings.length === 1 ? "room" : "rooms"}
            </Typography>
          )}
        </Stack>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Rooms you joined while signed in, newest first.
        </Typography>

        {status === "loading" && (
          <Stack spacing={1.5} aria-busy="true" aria-label="Loading history">
            {[0, 1, 2].map((item) => (
              <Skeleton
                key={item}
                variant="rounded"
                height={76}
                sx={{ borderRadius: "18px" }}
              />
            ))}
          </Stack>
        )}

        {status === "error" && (
          <Alert
            severity="error"
            variant="outlined"
            action={
              <Button color="inherit" size="small" onClick={retry}>
                Try again
              </Button>
            }
          >
            Your meeting history could not be loaded.
          </Alert>
        )}

        {status === "ready" && meetings.length === 0 && (
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 4, sm: 6 },
              borderRadius: "20px",
              textAlign: "center",
              borderStyle: "dashed",
            }}
          >
            <EventBusyOutlinedIcon
              sx={{ fontSize: 44, color: "text.secondary", mb: 1.5 }}
            />
            <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>
              No meetings yet
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Rooms show up here after you join them.
            </Typography>
            <Button component={Link} to="/home" variant="contained">
              Join a meeting
            </Button>
          </Paper>
        )}

        {status === "ready" && meetings.length > 0 && (
          <Stack component="ul" spacing={1.5} sx={{ m: 0, p: 0 }}>
            {meetings.map((meeting) => (
              <Paper
                key={meeting._id}
                component="li"
                variant="outlined"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  p: 2,
                  borderRadius: "18px",
                  listStyle: "none",
                }}
              >
                <Box
                  aria-hidden="true"
                  sx={{
                    display: "grid",
                    placeItems: "center",
                    width: 44,
                    height: 44,
                    flexShrink: 0,
                    borderRadius: "12px",
                    bgcolor: "rgba(142, 140, 255, 0.14)",
                    color: "secondary.main",
                  }}
                >
                  <MeetingRoomOutlinedIcon />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontFamily:
                        'ui-monospace, "Cascadia Code", Consolas, monospace',
                      fontWeight: 600,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {meeting.meetingCode}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatWhen(meeting.date)}
                  </Typography>
                </Box>
              </Paper>
            ))}
          </Stack>
        )}
      </Box>
    </Box>
  );
}
