import { useEffect, useState } from "react";
import {
  Button,
  FormControl,
  InputLabel,
  OutlinedInput,
  TextField,
  InputAdornment,
  IconButton,
  Box,
  Stack,
  Snackbar,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/auth";

export default function Authentication() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const { user, loading, handleRegister, handleLogin } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSignUp, setIsSignUp] = useState(
    searchParams.get("mode") === "signup"
  );
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const redirectTo = location.state?.from || "/home";

  // Signed-in users have nothing to do on this page.
  useEffect(() => {
    if (!loading && user) {
      navigate(redirectTo, { replace: true });
    }
  }, [loading, user, navigate, redirectTo]);

  const notify = (text) => {
    setMessage(text);
    setOpen(true);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (isSignUp && !name.trim()) {
      notify("Please enter your full name.");
      return;
    }
    if (!username.trim() || !password) {
      notify("Please enter your username and password.");
      return;
    }
    if (isSignUp && password.length < 6) {
      notify("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      if (isSignUp) {
        await handleRegister(name.trim(), username.trim(), password);
        notify("User created successfully! Please sign in.");
        setName("");
        setPassword("");
        setIsSignUp(false);
      } else {
        // The effect above redirects once the user is set.
        await handleLogin(username.trim(), password);
      }
    } catch (err) {
      notify(
        err.response?.data?.message ||
          (err.response ? "An unexpected error occurred." : err.message) ||
          "An unexpected error occurred."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleAuth}
      sx={{
        display: "flex",
        flexDirection: "column",
        maxWidth: "400px",
        marginTop: "4rem",
        marginInline: "auto",
        padding: 4,
        borderRadius: 2,
        boxShadow: 3,
      }}
      noValidate
    >
      <h1
        style={{
          display: "flex",
          justifyContent: "center",
          color: "#1976d2",
          marginBottom: "1rem",
        }}
      >
        Join us
      </h1>

      <Stack direction="row" spacing={2} sx={{ mb: 5 }}>
        <Button
          fullWidth
          variant={!isSignUp ? "contained" : "outlined"}
          onClick={() => setIsSignUp(false)}
        >
          Sign In
        </Button>
        <Button
          fullWidth
          variant={isSignUp ? "contained" : "outlined"}
          onClick={() => setIsSignUp(true)}
        >
          Sign Up
        </Button>
      </Stack>

      {isSignUp && (
        <TextField
          id="auth-fullname"
          label="Full Name"
          name="fullName"
          value={name}
          type="text"
          size="small"
          required
          fullWidth
          sx={{ mb: 2 }}
          variant="outlined"
          onChange={(e) => setName(e.target.value)}
        />
      )}

      <TextField
        id="auth-username"
        label="Username"
        name="username"
        type="text"
        value={username}
        size="small"
        required
        fullWidth
        variant="outlined"
        autoComplete="username"
        onChange={(e) => setUsername(e.target.value)}
      />

      <FormControl sx={{ my: 2 }} fullWidth variant="outlined" required>
        <InputLabel size="small" htmlFor="auth-password">
          Password
        </InputLabel>
        <OutlinedInput
          id="auth-password"
          type={showPassword ? "text" : "password"}
          name="password"
          value={password}
          size="small"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          onChange={(e) => setPassword(e.target.value)}
          endAdornment={
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle password visibility"
                onClick={() => setShowPassword((show) => !show)}
                onMouseDown={(event) => event.preventDefault()}
                edge="end"
                size="small"
              >
                {showPassword ? (
                  <VisibilityOff fontSize="inherit" />
                ) : (
                  <Visibility fontSize="inherit" />
                )}
              </IconButton>
            </InputAdornment>
          }
          label="Password"
        />
      </FormControl>

      <Button
        type="submit"
        variant="contained"
        size="large"
        disableElevation
        fullWidth
        disabled={submitting}
        sx={{ mt: 2 }}
      >
        {isSignUp ? "Sign Up" : "Sign In"}
      </Button>

      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={() => setOpen(false)}
        message={message}
      />
    </Box>
  );
}
