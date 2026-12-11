import { Server } from "socket.io";
import { allowedOrigins } from "../config/origins.js";

const MAX_CHAT_LENGTH = 2000;

export const connectToSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
    },
  });

  // True when both sockets are in at least one common call room.
  const shareRoom = (socket, otherId) => {
    for (const roomId of socket.rooms) {
      if (roomId === socket.id) continue;
      if (io.sockets.adapter.rooms.get(roomId)?.has(otherId)) return true;
    }
    return false;
  };

  io.on("connection", (socket) => {
    socket.on("join-call", (roomId) => {
      if (typeof roomId !== "string" || roomId.trim() === "") return;
      if (socket.rooms.has(roomId)) return;

      socket.join(roomId);

      const clientsInRoom = io.sockets.adapter.rooms.get(roomId);
      const otherClients = [];
      if (clientsInRoom) {
        clientsInRoom.forEach((clientId) => {
          if (clientId !== socket.id) {
            otherClients.push(clientId);
          }
        });
      }

      socket.emit("all-users", otherClients);
      socket.to(roomId).emit("user-joined", socket.id);
    });

    socket.on("signal", (toId, message) => {
      if (typeof toId !== "string" || !shareRoom(socket, toId)) return;
      io.to(toId).emit("signal", socket.id, message);
    });

    socket.on("chat-message", (data, sender, roomId) => {
      if (typeof data !== "string" || data.trim() === "") return;
      if (!socket.rooms.has(roomId)) return;
      socket
        .to(roomId)
        .emit(
          "chat-message",
          data.slice(0, MAX_CHAT_LENGTH),
          String(sender ?? "").slice(0, 60),
          socket.id
        );
    });

    // "disconnecting" still has the room list, so only the people who were
    // in a call with this socket are told that it left.
    socket.on("disconnecting", () => {
      for (const roomId of socket.rooms) {
        if (roomId === socket.id) continue;
        socket.to(roomId).emit("user-left", socket.id);
      }
    });
  });

  return io;
};
