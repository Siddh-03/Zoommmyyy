import { meetingPath } from "./meetingCode";

export const inviteLink = (roomId) =>
  `${window.location.origin}${meetingPath(roomId)}`;

// Copies text to the clipboard. Resolves to true when it worked.
export const copyText = async (text) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path below.
  }

  // Older browsers and pages without clipboard permission.
  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(field);
    return copied;
  } catch {
    return false;
  }
};

/**
 * Shares the invite through the system share sheet on touch devices and
 * copies the link everywhere else. Resolves to "shared", "copied" or "failed".
 */
export const shareInvite = async (roomId) => {
  const url = inviteLink(roomId);
  const touchDevice = window.matchMedia?.("(pointer: coarse)").matches;

  if (touchDevice && typeof navigator.share === "function") {
    try {
      await navigator.share({
        title: "Join my Zoommmyyy meeting",
        text: `Join my meeting with the code ${roomId}`,
        url,
      });
      return "shared";
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error?.name === "AbortError") return "shared";
    }
  }

  return (await copyText(url)) ? "copied" : "failed";
};
