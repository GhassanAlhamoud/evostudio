import { Server as SocketIOServer } from 'socket.io';
import type { Server as HTTPServer } from 'http';

let io: SocketIOServer | null = null;

export function initializeWebSocket(httpServer: HTTPServer) {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    path: '/api/socket.io',
  });

  io.on('connection', (socket) => {
    console.log('[WebSocket] Client connected:', socket.id);

    socket.on('join-run', (runId: number) => {
      socket.join(`run-${runId}`);
      console.log(`[WebSocket] Client ${socket.id} joined run-${runId}`);
    });

    socket.on('leave-run', (runId: number) => {
      socket.leave(`run-${runId}`);
      console.log(`[WebSocket] Client ${socket.id} left run-${runId}`);
    });

    socket.on('disconnect', () => {
      console.log('[WebSocket] Client disconnected:', socket.id);
    });
  });

  return io;
}

export function getWebSocketServer(): SocketIOServer | null {
  return io;
}

export function emitTelemetry(runId: number, data: {
  generation: number;
  bestFitness: number;
  avgFitness: number;
  worstFitness: number;
  diversity: number;
  evaluationsPerSecond?: number;
  constraintViolations?: number;
}) {
  if (!io) {
    console.warn('[WebSocket] Server not initialized');
    return;
  }
  io.to(`run-${runId}`).emit('telemetry', data);
}

export function emitRunStatus(runId: number, status: 'running' | 'paused' | 'stopped' | 'completed') {
  if (!io) {
    console.warn('[WebSocket] Server not initialized');
    return;
  }
  io.to(`run-${runId}`).emit('run-status', { status });
}

export function emitSolution(runId: number, solution: {
  genome: number[];
  fitness: number;
  generation: number;
  constraintViolations?: number;
}) {
  if (!io) {
    console.warn('[WebSocket] Server not initialized');
    return;
  }
  io.to(`run-${runId}`).emit('solution', solution);
}
