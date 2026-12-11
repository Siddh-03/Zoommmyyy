import { createTheme } from "@mui/material/styles";

// Shared with the CSS modules through the custom properties in index.css.
export const tokens = {
  bg: "#0E1018",
  surface: "#161926",
  surfaceRaised: "#1F2335",
  line: "rgba(255, 255, 255, 0.09)",
  text: "#ECEDF3",
  muted: "#A0A6BA",
  accent: "#FFA23F",
  accentInk: "#1B1203",
  violet: "#8E8CFF",
  danger: "#F2545B",
  success: "#46D39A",
};

const fontFamily =
  '"Manrope Variable", "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif';

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: tokens.accent,
      light: "#FFB564",
      dark: "#F3922B",
      contrastText: tokens.accentInk,
    },
    secondary: { main: tokens.violet, contrastText: "#0E1018" },
    error: { main: tokens.danger },
    success: { main: tokens.success },
    background: { default: tokens.bg, paper: tokens.surface },
    text: { primary: tokens.text, secondary: tokens.muted },
    divider: tokens.line,
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily,
    h1: { fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.08 },
    h2: { fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1.15 },
    h3: { fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2 },
    h4: { fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2 },
    h5: { fontWeight: 700, letterSpacing: "-0.01em" },
    h6: { fontWeight: 700, letterSpacing: "-0.01em" },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 700 },
    body1: { fontWeight: 500, lineHeight: 1.6 },
    body2: { fontWeight: 500, lineHeight: 1.55 },
    button: { textTransform: "none", fontWeight: 700, letterSpacing: 0 },
    overline: { fontWeight: 800, letterSpacing: "0.12em" },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, minHeight: 44, paddingInline: 20 },
        sizeLarge: { minHeight: 52, paddingInline: 28, fontSize: "1rem" },
        sizeSmall: { minHeight: 36, paddingInline: 14 },
        outlined: { borderColor: "rgba(255, 255, 255, 0.22)" },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: "rgba(255, 255, 255, 0.03)",
        },
        notchedOutline: { borderColor: "rgba(255, 255, 255, 0.18)" },
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true, enterDelay: 300 },
      styleOverrides: {
        tooltip: {
          backgroundColor: "#2A2F45",
          fontSize: "0.78rem",
          fontWeight: 600,
          padding: "6px 10px",
        },
        arrow: { color: "#2A2F45" },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 12, fontWeight: 600 } },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: tokens.surfaceRaised,
          border: `1px solid ${tokens.line}`,
          borderRadius: 14,
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 700,
          borderColor: "rgba(255, 255, 255, 0.16)",
          "&.Mui-selected": {
            backgroundColor: "rgba(255, 162, 63, 0.16)",
            color: tokens.accent,
          },
          "&.Mui-selected:hover": {
            backgroundColor: "rgba(255, 162, 63, 0.22)",
          },
        },
      },
    },
  },
});

export default theme;
