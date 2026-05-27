import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

let io: SocketIOServer | null = null;

export const initSocket = (server: HTTPServer) => {
  io = new SocketIOServer(server, {
    cors: {
      origin: '*', // Allow all origins in dev, customize for production
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`Socket client connected: ${socket.id}`);

    // Allow the client to join a room for a specific assignment ID
    socket.on('join-assignment', (assignmentId: string) => {
      console.log(`Socket ${socket.id} joined assignment room: ${assignmentId}`);
      socket.join(`assignment_${assignmentId}`);
    });

    socket.on('leave-assignment', (assignmentId: string) => {
      console.log(`Socket ${socket.id} left assignment room: ${assignmentId}`);
      socket.leave(`assignment_${assignmentId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error('Socket.IO is not initialized. Call initSocket first.');
  }
  return io;
};

export const emitToAssignmentRoom = (
  assignmentId: string,
  event: string,
  data: any
) => {
  try {
    const ioServer = getIO();
    ioServer.to(`assignment_${assignmentId}`).emit(event, data);
    console.log(`Emitted [${event}] to room [assignment_${assignmentId}]`, data);
  } catch (error) {
    console.error(`Failed to emit event ${event} to room ${assignmentId}:`, error);
  }
};
