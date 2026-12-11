import { Link } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import Brand from "../components/Brand";

export default function NotFound() {
  return (
    <Box
      component="main"
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        px: 3,
        py: 6,
        textAlign: "center",
      }}
    >
      <Box sx={{ maxWidth: 420 }}>
        <Brand />
        <Typography
          variant="h1"
          sx={{ mt: 5, mb: 1, fontSize: "4.5rem", color: "primary.main" }}
        >
          404
        </Typography>
        <Typography variant="h5" component="p" sx={{ mb: 1 }}>
          This page does not exist
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          The link may be mistyped. Meeting links look like /meet/your-code.
        </Typography>
        <Button component={Link} to="/" variant="contained">
          Back to start
        </Button>
      </Box>
    </Box>
  );
}
