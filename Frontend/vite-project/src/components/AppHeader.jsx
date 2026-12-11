import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from "@mui/material";
import VideoCallOutlinedIcon from "@mui/icons-material/VideoCallOutlined";
import HistoryIcon from "@mui/icons-material/History";
import LogoutIcon from "@mui/icons-material/Logout";
import Brand from "./Brand";
import { useAuth } from "../context/auth";
import { avatarColor, initialsOf } from "../utils/person";

const NAV_ITEMS = [
  { to: "/home", label: "Meetings", icon: <VideoCallOutlinedIcon /> },
  { to: "/history", label: "History", icon: <HistoryIcon /> },
];

// Top bar shared by the signed-in pages.
export default function AppHeader() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [anchor, setAnchor] = useState(null);

  const displayName = user?.name || user?.username || "Account";

  const handleLogout = () => {
    setAnchor(null);
    logout();
    navigate("/", { replace: true });
  };

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        borderBottom: 1,
        borderColor: "divider",
        bgcolor: "rgba(14, 16, 24, 0.82)",
        backdropFilter: "blur(14px)",
      }}
    >
      <Box
        sx={{
          maxWidth: 1160,
          mx: "auto",
          px: { xs: 2, sm: 3 },
          height: 68,
          display: "flex",
          alignItems: "center",
          gap: { xs: 1, sm: 3 },
        }}
      >
        <Brand to="/home" />

        <Box
          component="nav"
          aria-label="Main"
          sx={{ display: "flex", gap: 0.5, ml: "auto" }}
        >
          {NAV_ITEMS.map((item) => (
            <Button
              key={item.to}
              component={NavLink}
              to={item.to}
              color="inherit"
              startIcon={item.icon}
              aria-label={item.label}
              sx={{
                color: "text.secondary",
                minWidth: 44,
                px: { xs: 1.25, sm: 2 },
                "& .MuiButton-startIcon": {
                  mr: { xs: 0, sm: 1 },
                  ml: { xs: 0, sm: -0.5 },
                },
                "&.active": {
                  color: "text.primary",
                  bgcolor: "rgba(255, 255, 255, 0.07)",
                },
              }}
            >
              <Box
                component="span"
                sx={{ display: { xs: "none", sm: "inline" } }}
              >
                {item.label}
              </Box>
            </Button>
          ))}
        </Box>

        <Tooltip title="Account">
          <IconButton
            onClick={(event) => setAnchor(event.currentTarget)}
            aria-label="Open account menu"
            aria-haspopup="menu"
            aria-expanded={Boolean(anchor)}
            sx={{ p: 0.5 }}
          >
            <Avatar
              sx={{
                width: 38,
                height: 38,
                bgcolor: avatarColor(displayName),
                color: "#fff",
                fontSize: "0.9rem",
                fontWeight: 800,
              }}
            >
              {initialsOf(displayName)}
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={anchor}
          open={Boolean(anchor)}
          onClose={() => setAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          slotProps={{ paper: { sx: { mt: 1, minWidth: 220 } } }}
        >
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography sx={{ fontWeight: 700 }} noWrap>
              {displayName}
            </Typography>
            {user?.username && (
              <Typography variant="body2" color="text.secondary" noWrap>
                @{user.username}
              </Typography>
            )}
          </Box>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ mt: 0.5 }}>
            <ListItemIcon>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            Sign out
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
}
