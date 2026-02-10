import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const initSocket = () => {
  if (!socket) {
    socket = io("http://localhost:5000", {
      autoConnect: true,
      reconnection: true
    });
    
    socket.on("connect", () => {
      console.log("✅ Socket connected");
    });
    
    socket.on("disconnect", () => {
      console.log("❌ Socket disconnected");
    });
  }
  
  return socket;
};

export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
