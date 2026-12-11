import { io } from "socket.io-client";
import { SOCKET_URL } from "../environment";

const RTC_CONFIG = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const MAX_NAME_LENGTH = 60;
const MAX_MESSAGE_LENGTH = 2000;

export const REACTIONS = ["👍", "👏", "❤️", "😂", "😮", "🎉"];
const REACTION_LIFETIME_MS = 4000;
const MAX_ACTIVE_REACTIONS_PER_PERSON = 4;

export const initialMeetingState = {
  phase: "lobby", // "lobby" | "joined"
  connection: "idle", // "idle" | "connecting" | "connected" | "reconnecting"
  preparing: true, // waiting for the first camera / microphone answer
  localStream: null, // what the local preview shows (camera or screen)
  audioOn: false,
  videoOn: false,
  screenOn: false,
  handRaised: false,
  canShareScreen: false,
  mediaError: "",
  name: "",
  selfId: "",
  joinedAt: null, // timestamp of the moment this client entered the call
  peers: [],
  messages: [],
  reactions: [], // { id, from: peer id or "self", emoji }
};

const describeMediaError = (error, device) => {
  switch (error?.name) {
    case "NotAllowedError":
    case "SecurityError":
      return `Access to the ${device} is blocked. Allow it in your browser's site settings and try again.`;
    case "NotFoundError":
    case "OverconstrainedError":
      return `No ${device} was found on this device.`;
    case "NotReadableError":
    case "AbortError":
      return `The ${device} is in use by another application.`;
    default:
      return `Could not start the ${device}.`;
  }
};

const stopTrack = (track) => {
  if (!track) return;
  track.onended = null;
  track.stop();
};

/**
 * Owns the local media, the signalling socket and one RTCPeerConnection per
 * remote participant. It is framework independent: every change is pushed to
 * the `onChange` callback as a new state snapshot.
 *
 * Signalling uses the server's "signal" relay with three message shapes:
 *   { sdp }  session descriptions
 *   { ice }  ICE candidates
 *   { meta } display name, microphone / camera state and raised hand
 *   { reaction } a short-lived emoji reaction
 */
export class MeetingClient {
  constructor(roomId, onChange) {
    this.roomId = roomId;
    this.onChange = onChange;
    this.state = { ...initialMeetingState };
    this.destroyed = false;

    this.socket = null;
    this.peers = new Map();

    this.micTrack = null;
    this.cameraTrack = null;
    this.screenTrack = null;
    this.outbound = null;
    this.resumeCameraAfterShare = false;
    this.busy = { audio: false, video: false, screen: false };
    this.messageCounter = 0;
    this.reactionCounter = 0;
    this.reactionTimers = new Set();
  }

  setState(patch) {
    if (this.destroyed) return;
    this.state = { ...this.state, ...patch };
    this.onChange(this.state);
  }

  // ---------------------------------------------------------------- media

  /** Asks for the camera and microphone so the lobby can show a preview. */
  async prepare() {
    this.setState({});
    const devices = navigator.mediaDevices;
    if (!devices?.getUserMedia) {
      this.setState({
        preparing: false,
        mediaError:
          "This browser cannot use a camera or microphone here. Open the page over HTTPS in a current browser.",
      });
      return;
    }

    const tracks = [];
    let mediaError = "";
    try {
      const stream = await devices.getUserMedia({ audio: true, video: true });
      tracks.push(...stream.getTracks());
    } catch (firstError) {
      // One missing or blocked device must not cost us the other one.
      const [audio, video] = await Promise.allSettled([
        devices.getUserMedia({ audio: true }),
        devices.getUserMedia({ video: true }),
      ]);
      if (audio.status === "fulfilled") tracks.push(...audio.value.getTracks());
      if (video.status === "fulfilled") tracks.push(...video.value.getTracks());

      if (audio.status === "rejected" && video.status === "rejected") {
        mediaError = describeMediaError(firstError, "camera and microphone");
      } else if (audio.status === "rejected") {
        mediaError = describeMediaError(audio.reason, "microphone");
      } else if (video.status === "rejected") {
        mediaError = describeMediaError(video.reason, "camera");
      }
    }

    if (this.destroyed) {
      tracks.forEach(stopTrack);
      return;
    }

    const mic = tracks.find((track) => track.kind === "audio") || null;
    const camera = tracks.find((track) => track.kind === "video") || null;
    if (mic) this.useMic(mic);
    if (camera) this.useCamera(camera);

    this.setState({
      preparing: false,
      canShareScreen: typeof devices.getDisplayMedia === "function",
      audioOn: Boolean(mic),
      videoOn: Boolean(camera),
      mediaError,
    });
    this.syncOutgoing("audio");
    this.syncOutgoing("video");
  }

  useMic(track) {
    this.micTrack = track;
    // Fires when the device is unplugged or the permission is revoked.
    track.onended = () => {
      if (this.micTrack !== track) return;
      this.micTrack = null;
      this.setState({ audioOn: false });
      this.syncOutgoing("audio");
    };
  }

  useCamera(track) {
    this.cameraTrack = track;
    track.onended = () => {
      if (this.cameraTrack !== track) return;
      this.cameraTrack = null;
      this.setState({ videoOn: false });
      this.syncOutgoing("video");
    };
  }

  localTrack(kind) {
    if (kind === "audio") return this.micTrack;
    return this.screenTrack || this.cameraTrack;
  }

  /** Pushes the current local track of `kind` to every peer and the preview. */
  syncOutgoing(kind) {
    if (this.destroyed) return;
    const track = this.localTrack(kind);
    for (const entry of this.peers.values()) {
      this.setSenderTrack(entry, kind, track).catch((error) =>
        console.warn("Could not update the outgoing track:", error)
      );
    }
    if (kind === "video") {
      this.setState({ localStream: track ? new MediaStream([track]) : null });
    }
    this.broadcastMeta();
  }

  async toggleAudio() {
    if (this.destroyed || this.busy.audio) return;

    if (this.micTrack) {
      const audioOn = !this.state.audioOn;
      this.micTrack.enabled = audioOn;
      this.setState({ audioOn });
      this.broadcastMeta();
      return;
    }

    // No microphone yet (blocked or missing when the page loaded): ask again.
    this.busy.audio = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const track = stream.getAudioTracks()[0];
      if (this.destroyed) {
        stopTrack(track);
        return;
      }
      this.useMic(track);
      this.setState({ audioOn: true, mediaError: "" });
      this.syncOutgoing("audio");
    } catch (error) {
      this.setState({ mediaError: describeMediaError(error, "microphone") });
    } finally {
      this.busy.audio = false;
    }
  }

  async toggleVideo() {
    // The camera is paused while the screen is being shared.
    if (this.destroyed || this.busy.video || this.screenTrack) return;

    this.busy.video = true;
    try {
      if (this.cameraTrack) {
        // Stopping the track releases the camera and turns its light off.
        stopTrack(this.cameraTrack);
        this.cameraTrack = null;
        this.setState({ videoOn: false });
        this.syncOutgoing("video");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const track = stream.getVideoTracks()[0];
      if (this.destroyed || this.screenTrack) {
        stopTrack(track);
        return;
      }
      this.useCamera(track);
      this.setState({ videoOn: true, mediaError: "" });
      this.syncOutgoing("video");
    } catch (error) {
      this.setState({ mediaError: describeMediaError(error, "camera") });
    } finally {
      this.busy.video = false;
    }
  }

  async toggleScreen() {
    if (this.destroyed || this.busy.screen) return;
    if (this.screenTrack) {
      await this.stopScreenShare();
      return;
    }

    this.busy.screen = true;
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      const track = stream.getVideoTracks()[0];
      if (this.destroyed || !track) {
        stream.getTracks().forEach(stopTrack);
        return;
      }

      this.resumeCameraAfterShare = Boolean(this.cameraTrack);
      stopTrack(this.cameraTrack);
      this.cameraTrack = null;

      this.screenTrack = track;
      // The browser's own "Stop sharing" button ends the track.
      track.onended = () => {
        this.stopScreenShare();
      };
      this.setState({ screenOn: true, videoOn: false, mediaError: "" });
      this.syncOutgoing("video");
    } catch (error) {
      // Closing the picker is not an error worth reporting.
      if (error?.name !== "NotAllowedError" && error?.name !== "AbortError") {
        this.setState({ mediaError: "Could not start screen sharing." });
      }
    } finally {
      this.busy.screen = false;
    }
  }

  async stopScreenShare() {
    if (!this.screenTrack) return;
    stopTrack(this.screenTrack);
    this.screenTrack = null;
    this.setState({ screenOn: false });
    this.syncOutgoing("video");

    if (this.resumeCameraAfterShare) {
      this.resumeCameraAfterShare = false;
      await this.toggleVideo();
    }
  }

  clearMediaError() {
    this.setState({ mediaError: "" });
  }

  // ------------------------------------------------------------ signalling

  join(displayName) {
    if (this.destroyed || this.socket) return;

    const name = String(displayName ?? "")
      .trim()
      .slice(0, MAX_NAME_LENGTH);
    this.setState({ phase: "joined", connection: "connecting", name });

    const socket = io(SOCKET_URL);
    this.socket = socket;

    socket.on("connect", () => {
      // After a reconnect this client has a new id, so every old peer
      // connection is stale and gets rebuilt from the fresh user list.
      this.closeAllPeers();
      this.setState({
        connection: "connected",
        selfId: socket.id,
        joinedAt: this.state.joinedAt ?? Date.now(),
      });
      socket.emit("join-call", this.roomId);
    });

    socket.on("disconnect", () => {
      this.closeAllPeers();
      this.setState({ connection: "reconnecting" });
    });

    socket.on("all-users", (ids) => {
      if (!Array.isArray(ids)) return;
      ids.forEach((id) => this.createPeer(id, true));
    });

    socket.on("user-joined", (id) => {
      this.createPeer(id, false);
    });

    socket.on("user-left", (id) => {
      this.removePeer(id);
    });

    socket.on("signal", (fromId, message) => {
      this.handleSignal(fromId, message);
    });

    socket.on("chat-message", (text, sender, senderId) => {
      if (senderId === socket.id) return;
      this.addMessage({ text, sender, mine: false });
    });
  }

  sendSignal(toId, payload) {
    if (!this.socket?.connected) return;
    this.socket.emit("signal", toId, JSON.stringify(payload));
  }

  currentMeta() {
    const { name, audioOn, videoOn, screenOn, handRaised } = this.state;
    return { name, audioOn, videoOn, screenOn, handRaised };
  }

  broadcastMeta() {
    const meta = this.currentMeta();
    for (const id of this.peers.keys()) {
      this.sendSignal(id, { meta });
    }
  }

  createPeer(id, initiator) {
    if (this.destroyed || !this.socket || id === this.socket.id) return null;
    const existing = this.peers.get(id);
    if (existing) return existing;

    const pc = new RTCPeerConnection(RTC_CONFIG);
    const entry = {
      id,
      pc,
      // Both sides derive opposite roles from the two socket ids. The polite
      // side gives way when both happen to send an offer at the same time.
      polite: this.socket.id > id,
      makingOffer: false,
      ignoreOffer: false,
      settingRemoteAnswer: false,
      pendingCandidates: [],
      stream: null,
      meta: null,
    };
    this.peers.set(id, entry);

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) this.sendSignal(id, { ice: candidate });
    };

    pc.ontrack = ({ track }) => {
      const tracks = entry.stream ? entry.stream.getTracks() : [];
      if (tracks.includes(track)) return;
      // A new MediaStream object makes the <video> element pick the track up.
      entry.stream = new MediaStream([...tracks, track]);
      this.publishPeers();
    };

    pc.onnegotiationneeded = async () => {
      try {
        entry.makingOffer = true;
        await pc.setLocalDescription();
        if (this.peers.get(id) === entry) {
          this.sendSignal(id, { sdp: pc.localDescription });
        }
      } catch (error) {
        if (pc.signalingState !== "closed") {
          console.error("Could not create an offer:", error);
        }
      } finally {
        entry.makingOffer = false;
      }
    };

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === "failed") pc.restartIce();
    };

    pc.onconnectionstatechange = () => {
      if (this.peers.get(id) === entry) this.publishPeers();
    };

    if (initiator) {
      // The joining side always offers one audio and one video line, even
      // without a local track, so media can be added later by a plain
      // replaceTrack. The answering side attaches its tracks when the offer
      // arrives (see handleSignal), which keeps the two sides from racing.
      if (!this.outbound) this.outbound = new MediaStream();
      for (const kind of ["audio", "video"]) {
        const track = this.localTrack(kind);
        if (track) pc.addTrack(track, this.outbound);
        else pc.addTransceiver(kind, { direction: "sendrecv" });
      }
    }

    this.publishPeers();
    this.sendSignal(id, { meta: this.currentMeta() });
    return entry;
  }

  async setSenderTrack(entry, kind, track) {
    const { pc } = entry;
    if (pc.signalingState === "closed") return;

    const transceiver = pc
      .getTransceivers()
      .find(
        (candidate) =>
          candidate.receiver.track?.kind === kind &&
          candidate.currentDirection !== "stopped"
      );
    // No transceiver yet means the first offer has not arrived. The track is
    // attached while answering it.
    if (!transceiver) return;
    if (transceiver.sender.track === track) return;

    await transceiver.sender.replaceTrack(track);
    if (track && pc.signalingState !== "closed") {
      if (transceiver.direction === "recvonly") {
        transceiver.direction = "sendrecv";
      } else if (transceiver.direction === "inactive") {
        transceiver.direction = "sendonly";
      }
    }
  }

  async handleSignal(fromId, rawMessage) {
    if (this.destroyed || !this.socket || fromId === this.socket.id) return;

    let message;
    try {
      message = JSON.parse(rawMessage);
    } catch {
      return;
    }
    if (!message || typeof message !== "object") return;

    let entry = this.peers.get(fromId);

    if (message.meta) {
      if (!entry) return;
      const { name, audioOn, videoOn, screenOn, handRaised } = message.meta;
      entry.meta = {
        name: String(name ?? "").slice(0, MAX_NAME_LENGTH),
        audioOn: Boolean(audioOn),
        videoOn: Boolean(videoOn),
        screenOn: Boolean(screenOn),
        handRaised: Boolean(handRaised),
      };
      this.publishPeers();
      return;
    }

    if (message.reaction) {
      if (entry) this.addReaction(fromId, message.reaction);
      return;
    }

    if (!entry) {
      if (message.sdp?.type !== "offer") return;
      entry = this.createPeer(fromId, false);
      if (!entry) return;
    }
    const { pc } = entry;

    try {
      if (message.sdp) {
        const description = message.sdp;
        const readyForOffer =
          !entry.makingOffer &&
          (pc.signalingState === "stable" || entry.settingRemoteAnswer);
        const offerCollision = description.type === "offer" && !readyForOffer;

        entry.ignoreOffer = !entry.polite && offerCollision;
        if (entry.ignoreOffer) return;

        entry.settingRemoteAnswer = description.type === "answer";
        try {
          await pc.setRemoteDescription(description);
        } finally {
          entry.settingRemoteAnswer = false;
        }

        const queued = entry.pendingCandidates.splice(0);
        for (const candidate of queued) {
          await pc.addIceCandidate(candidate).catch(() => {});
        }

        if (description.type === "offer") {
          await this.setSenderTrack(entry, "audio", this.localTrack("audio"));
          await this.setSenderTrack(entry, "video", this.localTrack("video"));
          await pc.setLocalDescription();
          this.sendSignal(fromId, { sdp: pc.localDescription });
        }
      } else if (message.ice) {
        if (!pc.remoteDescription) {
          entry.pendingCandidates.push(message.ice);
          return;
        }
        try {
          await pc.addIceCandidate(message.ice);
        } catch (error) {
          if (!entry.ignoreOffer) throw error;
        }
      }
    } catch (error) {
      if (pc.signalingState !== "closed") {
        console.error("Signalling error:", error);
      }
    }
  }

  closePeer(entry) {
    const { pc } = entry;
    pc.onicecandidate = null;
    pc.ontrack = null;
    pc.onnegotiationneeded = null;
    pc.oniceconnectionstatechange = null;
    pc.onconnectionstatechange = null;
    pc.close();
  }

  removePeer(id) {
    const entry = this.peers.get(id);
    if (!entry) return;
    this.closePeer(entry);
    this.peers.delete(id);
    this.publishPeers();
  }

  closeAllPeers() {
    for (const entry of this.peers.values()) this.closePeer(entry);
    this.peers.clear();
    this.publishPeers();
  }

  publishPeers() {
    this.setState({
      peers: Array.from(this.peers.values(), (entry) => ({
        id: entry.id,
        stream: entry.stream,
        name: entry.meta?.name || "",
        // null means the peer has not told us yet.
        audioOn: entry.meta ? entry.meta.audioOn : null,
        videoOn: entry.meta ? entry.meta.videoOn : null,
        screenOn: entry.meta ? entry.meta.screenOn : false,
        handRaised: entry.meta ? entry.meta.handRaised : false,
        connectionState: entry.pc.connectionState,
      })),
    });
  }

  // ---------------------------------------------------- hand and reactions

  toggleHand() {
    if (this.destroyed) return;
    this.setState({ handRaised: !this.state.handRaised });
    this.broadcastMeta();
  }

  sendReaction(emoji) {
    if (this.destroyed || !REACTIONS.includes(emoji)) return;
    for (const id of this.peers.keys()) {
      this.sendSignal(id, { reaction: emoji });
    }
    this.addReaction("self", emoji);
  }

  addReaction(from, emoji) {
    if (!REACTIONS.includes(emoji)) return;
    const active = this.state.reactions.filter((item) => item.from === from);
    if (active.length >= MAX_ACTIVE_REACTIONS_PER_PERSON) return;

    this.reactionCounter += 1;
    const id = this.reactionCounter;
    this.setState({
      reactions: [...this.state.reactions, { id, from, emoji }],
    });

    const timer = setTimeout(() => {
      this.reactionTimers.delete(timer);
      this.setState({
        reactions: this.state.reactions.filter((item) => item.id !== id),
      });
    }, REACTION_LIFETIME_MS);
    this.reactionTimers.add(timer);
  }

  // ------------------------------------------------------------------ chat

  addMessage({ text, sender, mine }) {
    if (typeof text !== "string" || text.trim() === "") return;
    this.messageCounter += 1;
    this.setState({
      messages: [
        ...this.state.messages,
        {
          id: this.messageCounter,
          text: text.slice(0, MAX_MESSAGE_LENGTH),
          sender: String(sender ?? "").slice(0, MAX_NAME_LENGTH) || "Guest",
          mine,
          time: Date.now(),
        },
      ],
    });
  }

  /** Returns false when the message could not be sent. */
  sendMessage(text) {
    const trimmed = String(text ?? "")
      .trim()
      .slice(0, MAX_MESSAGE_LENGTH);
    if (!trimmed || !this.socket?.connected) return false;
    this.socket.emit("chat-message", trimmed, this.state.name, this.roomId);
    this.addMessage({ text: trimmed, sender: this.state.name, mine: true });
    return true;
  }

  // --------------------------------------------------------------- cleanup

  /** Leaves the call and releases the camera, microphone and screen. */
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;

    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
    for (const entry of this.peers.values()) this.closePeer(entry);
    this.peers.clear();
    for (const timer of this.reactionTimers) clearTimeout(timer);
    this.reactionTimers.clear();

    stopTrack(this.micTrack);
    stopTrack(this.cameraTrack);
    stopTrack(this.screenTrack);
    this.micTrack = null;
    this.cameraTrack = null;
    this.screenTrack = null;
  }
}
