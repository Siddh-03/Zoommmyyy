import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import Brand from "../components/Brand";
import { useAuth } from "../context/auth";

const MIN_PASSWORD_LENGTH = 6;

export default function Authentication() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const { user, loading, handleRegister, handleLogin } = useAuth();

  const [mode, setMode] = useState(
    searchParams.get("mode") === "signup" ? "signup" : "signin"
  );
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isSignUp = mode === "signup";
  const redirectTo = location.state?.from || "/home";

  // Signed-in users have nothing to do on this page.
  useEffect(() => {
    if (!loading && user) {
      navigate(redirectTo, { replace: true });
    }
  }, [loading, user, navigate, redirectTo]);

  const switchMode = (nextMode) => {
    if (!nextMode || nextMode === mode) return;
    setMode(nextMode);
    setFieldErrors({});
    setFormError("");
    setNotice("");
  };

  const validate = () => {
    const errors = {};
    if (isSignUp && !name.trim()) errors.name = "Enter your name.";
    if (!username.trim()) errors.username = "Enter your username.";
    if (!password) {
      errors.password = "Enter your password.";
    } else if (isSignUp && password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAuth = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setFormError("");
    setNotice("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isSignUp) {
        await handleRegister(name.trim(), username.trim(), password);
        setNotice("Account created. Sign in to continue.");
        setName("");
        setPassword("");
        setMode("signin");
      } else {
        // The effect above redirects once the user is set.
        await handleLogin(username.trim(), password);
      }
    } catch (err) {
      const serverMessage = err.response?.data?.message;
      if (serverMessage) {
        setFormError(serverMessage);
      } else if (err.response) {
        setFormError("Something went wrong. Please try again.");
      } else if (err.request) {
        setFormError(
          "Could not reach the server. It may be waking up, try again in a moment."
        );
      } else {
        setFormError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const clearFieldError = (field) =>
    setFieldErrors((errors) => ({ ...errors, [field]: "" }));

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) minmax(0, 1fr)" },
      }}
    >
      <Box
        component="aside"
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 4,
          p: 6,
          borderRight: 1,
          borderColor: "divider",
          background:
            "radial-gradient(90% 60% at 0% 100%, rgba(142, 140, 255, 0.16), transparent 70%), #121522",
        }}
      >
        <Brand />
        <Box sx={{ maxWidth: 440 }}>
          <Box
            sx={{
              mb: 4,
              p: 2.5,
              borderRadius: "28px",
              bgcolor: "#FFFFFF",
              lineHeight: 0,
            }}
          >
            <Box
              component="img"
              src="/logo3.png"
              alt=""
              sx={{ display: "block", width: "100%", height: "auto" }}
            />
          </Box>
          <Typography variant="h4" component="p" sx={{ mb: 1.5 }}>
            Face to face, wherever you are.
          </Typography>
          <Typography color="text.secondary">
            Sign in to keep a history of your rooms and jump back into any of
            them with the same code.
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Calls connect directly between browsers.
        </Typography>
      </Box>

      <Box
        component="main"
        sx={{
          display: "flex",
          flexDirection: "column",
          px: { xs: 2.5, sm: 4 },
          py: { xs: 3, sm: 4 },
        }}
      >
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <Box sx={{ display: { xs: "block", md: "none" } }}>
            <Brand />
          </Box>
          <Button
            component={Link}
            to="/"
            color="inherit"
            size="small"
            startIcon={<ArrowBackIcon />}
            sx={{ ml: "auto", color: "text.secondary" }}
          >
            Back
          </Button>
        </Stack>

        <Box
          component="form"
          onSubmit={handleAuth}
          noValidate
          sx={{
            width: "100%",
            maxWidth: 400,
            m: "auto",
            py: 4,
            display: "flex",
            flexDirection: "column",
            gap: 2.25,
          }}
        >
          <Box sx={{ mb: 0.5 }}>
            <Typography variant="h4" component="h1" sx={{ mb: 0.75 }}>
              {isSignUp ? "Create your account" : "Welcome back"}
            </Typography>
            <Typography color="text.secondary">
              {isSignUp
                ? "It takes a name, a username and a password."
                : "Sign in to join meetings and see your history."}
            </Typography>
          </Box>

          <ToggleButtonGroup
            value={mode}
            exclusive
            fullWidth
            size="small"
            onChange={(event, nextMode) => switchMode(nextMode)}
            aria-label="Choose sign in or create account"
          >
            <ToggleButton value="signin">Sign in</ToggleButton>
            <ToggleButton value="signup">Create account</ToggleButton>
          </ToggleButtonGroup>

          {formError && (
            <Alert severity="error" variant="outlined">
              {formError}
            </Alert>
          )}
          {notice && (
            <Alert severity="success" variant="outlined">
              {notice}
            </Alert>
          )}

          {isSignUp && (
            <TextField
              id="auth-fullname"
              label="Full name"
              name="name"
              value={name}
              required
              fullWidth
              autoComplete="name"
              error={Boolean(fieldErrors.name)}
              helperText={fieldErrors.name}
              onChange={(event) => {
                setName(event.target.value);
                clearFieldError("name");
              }}
            />
          )}

          <TextField
            id="auth-username"
            label="Username"
            name="username"
            value={username}
            required
            fullWidth
            autoComplete="username"
            slotProps={{ htmlInput: { autoCapitalize: "none", maxLength: 60 } }}
            error={Boolean(fieldErrors.username)}
            helperText={fieldErrors.username}
            onChange={(event) => {
              setUsername(event.target.value);
              clearFieldError("username");
            }}
          />

          <TextField
            id="auth-password"
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            required
            fullWidth
            autoComplete={isSignUp ? "new-password" : "current-password"}
            error={Boolean(fieldErrors.password)}
            helperText={
              fieldErrors.password ||
              (isSignUp ? `At least ${MIN_PASSWORD_LENGTH} characters.` : "")
            }
            onChange={(event) => {
              setPassword(event.target.value);
              clearFieldError("password");
            }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowPassword((show) => !show)}
                      onMouseDown={(event) => event.preventDefault()}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            loading={submitting}
            sx={{ mt: 0.5 }}
          >
            {isSignUp ? "Create account" : "Sign in"}
          </Button>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: "center" }}
          >
            {isSignUp ? "Already have an account? " : "New to Zoommmyyy? "}
            <Box
              component="button"
              type="button"
              onClick={() => switchMode(isSignUp ? "signin" : "signup")}
              sx={{
                p: 0,
                border: 0,
                background: "none",
                color: "primary.main",
                font: "inherit",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {isSignUp ? "Sign in" : "Create one"}
            </Box>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
