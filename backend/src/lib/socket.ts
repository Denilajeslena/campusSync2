import { Server } from "socket.io";

let io: Server;

export function initSocket(server: any) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    // Student registration notifications
    socket.on("studentRegistration", (data) => {
      // Notify Club Admin
      io.to(`clubAdmin_${data.clubId}`).emit("newStudentRegistration", data);
      // Notify Super Admin
      io.to("superAdmin").emit("studentRegistered", data);
    });

    // Approval/rejection notifications
    socket.on("registrationStatus", (data) => {
      io.to(`student_${data.studentId}`).emit("registrationStatusUpdate", data);
    });
  });
}

export function getIO() {
  return io;
}
