import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import IconButton from "@mui/material/IconButton";
import RestoreIcon from "@mui/icons-material/Restore";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { useAuth } from "../context/auth";
import { meetingPath, normalizeMeetingCode } from "../utils/meetingCode";

export default function Home() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [meetingCode, setMeetingCode] = useState("");
  const [error, setError] = useState("");

  // The meeting is added to the history once the call is actually joined.
  const handleJoinVideoCall = (event) => {
    event.preventDefault();
    const code = normalizeMeetingCode(meetingCode);
    if (!code) {
      setError("Enter a meeting code to join.");
      return;
    }
    navigate(meetingPath(code));
  };

  return (
    <>
      <div className="navBar">
        <div style={{ display: "flex", alignItems: "center" }}>
          <h2>Welcome to Zoommmyyy</h2>
        </div>

        <div style={{ display: "flex", alignItems: "center" }}>
          <IconButton onClick={() => navigate("/history")}>
            <RestoreIcon />
            <p>History</p>
          </IconButton>

          <Button
            onClick={() => {
              logout();
              navigate("/auth");
            }}
          >
            Logout
          </Button>
        </div>
      </div>
      <div className="meetContainer">
        <div className="leftPannel">
          <h2>Providing Quality Video call just like Quality Websites</h2>

          <form
            onSubmit={handleJoinVideoCall}
            style={{ display: "flex", gap: "10px" }}
          >
            <TextField
              value={meetingCode}
              onChange={(e) => {
                setMeetingCode(e.target.value);
                setError("");
              }}
              id="meeting-code"
              label="Meeting Code"
              variant="outlined"
              error={Boolean(error)}
              helperText={error}
            />
            <Button type="submit" variant="contained">
              Join
            </Button>
          </form>
        </div>
        <div className="rightPannel">
          <img src="/logo3.png" alt="" />
        </div>
      </div>
    </>
  );
}
