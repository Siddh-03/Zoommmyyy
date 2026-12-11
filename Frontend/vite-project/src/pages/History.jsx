import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Snackbar,
  Card,
  CardContent,
  Typography,
  IconButton,
  CircularProgress,
  Box,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import { useAuth } from "../context/auth";

export default function History() {
  const { getHistoryOfUser } = useAuth();
  const navigate = useNavigate();

  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchHistory = async () => {
      try {
        const history = await getHistoryOfUser();
        if (!cancelled) setMeetings(history);
      } catch (error) {
        console.error("Failed to fetch history:", error);
        if (!cancelled) {
          setSnackbarMessage("Failed to load meeting history.");
          setSnackbarOpen(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchHistory();
    return () => {
      cancelled = true;
    };
  }, [getHistoryOfUser]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <div>
      <IconButton onClick={() => navigate("/home")} aria-label="go to home">
        <HomeIcon />
      </IconButton>

      {meetings.length === 0 ? (
        <Typography sx={{ textAlign: "center", marginTop: 4 }}>
          No meeting history found.
        </Typography>
      ) : (
        meetings.map((meeting) => (
          <Card key={meeting._id} variant="outlined" sx={{ margin: 2 }}>
            <CardContent>
              <Typography
                sx={{ fontSize: 14 }}
                color="text.secondary"
                gutterBottom
              >
                Meeting on {new Date(meeting.date).toLocaleDateString()}
              </Typography>
              <Typography color="text.secondary">
                Room ID: {meeting.meetingCode}
              </Typography>
            </CardContent>
          </Card>
        ))
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
      />
    </div>
  );
}
