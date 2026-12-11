import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AppHeader from "../components/AppHeader";
import { useAuth } from "../context/auth";
import { formatWhen } from "../utils/dates";
import { copyText, inviteLink } from "../utils/invite";
import { meetingPath } from "../utils/meetingCode";

export default function History() {
  const { getHistoryOfUser, removeFromHistory, clearHistory } = useAuth();

  const [meetings, setMeetings] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [notice, setNotice] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [busy, setBusy] = useState(false);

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

  const copyInvite = async (meeting) => {
    const copied = await copyText(inviteLink(meeting.meetingCode));
    setNotice(copied ? "Invite link copied" : "Could not copy the link");
  };

  const removeMeeting = async (meeting) => {
    // Remove the row right away and put it back if the server refuses.
    const previous = meetings;
    setMeetings((list) => list.filter((item) => item._id !== meeting._id));
    try {
      await removeFromHistory(meeting._id);
      setNotice("Removed from history");
    } catch (error) {
      console.error("Failed to remove the meeting:", error);
      setMeetings(previous);
      setNotice("Could not remove the meeting. Please try again.");
    }
  };

  const clearAll = async () => {
    setBusy(true);
    try {
      await clearHistory();
      setMeetings([]);
      setNotice("History cleared");
    } catch (error) {
      console.error("Failed to clear the history:", error);
      setNotice("Could not clear the history. Please try again.");
    } finally {
      setBusy(false);
      setConfirmClear(false);
    }
  };

  const hasMeetings = status === "ready" && meetings.length > 0;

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
            alignItems: "center",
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
          {hasMeetings && (
            <Button
              size="small"
              color="inherit"
              startIcon={<DeleteOutlineIcon />}
              onClick={() => setConfirmClear(true)}
              sx={{ color: "text.secondary", flexShrink: 0 }}
            >
              Clear all
            </Button>
          )}
        </Stack>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          {hasMeetings
            ? `${meetings.length} ${
                meetings.length === 1 ? "room" : "rooms"
              } you joined while signed in, newest first.`
            : "Rooms you joined while signed in, newest first."}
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
              Start or join a meeting
            </Button>
          </Paper>
        )}

        {hasMeetings && (
          <Stack component="ul" spacing={1.5} sx={{ m: 0, p: 0 }}>
            {meetings.map((meeting) => (
              <Paper
                key={meeting._id}
                component="li"
                variant="outlined"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: { xs: "wrap", sm: "nowrap" },
                  gap: { xs: 1.5, sm: 2 },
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
                <Box sx={{ minWidth: 0, flex: 1 }}>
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
                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{
                    alignItems: "center",
                    ml: { xs: "auto", sm: 0 },
                    flexShrink: 0,
                  }}
                >
                  <Tooltip title="Copy invite link">
                    <IconButton
                      aria-label={`Copy invite link for ${meeting.meetingCode}`}
                      onClick={() => copyInvite(meeting)}
                    >
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Remove from history">
                    <IconButton
                      aria-label={`Remove ${meeting.meetingCode} from history`}
                      onClick={() => removeMeeting(meeting)}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Button
                    component={Link}
                    to={meetingPath(meeting.meetingCode)}
                    size="small"
                    variant="outlined"
                    color="inherit"
                    aria-label={`Rejoin ${meeting.meetingCode}`}
                    sx={{ ml: 0.5 }}
                  >
                    Rejoin
                  </Button>
                </Stack>
              </Paper>
            ))}
          </Stack>
        )}
      </Box>

      <Dialog
        open={confirmClear}
        onClose={() => (busy ? null : setConfirmClear(false))}
        aria-labelledby="clear-history-title"
        slotProps={{ paper: { sx: { borderRadius: "20px", maxWidth: 420 } } }}
      >
        <DialogTitle id="clear-history-title" sx={{ fontWeight: 800 }}>
          Clear your meeting history?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            All {meetings.length} entries will be removed from your account.
            The rooms themselves keep working for anyone who has the code.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            color="inherit"
            onClick={() => setConfirmClear(false)}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={clearAll}
            loading={busy}
          >
            Clear history
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={3000}
        onClose={() => setNotice("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        message={notice}
      />
    </Box>
  );
}
