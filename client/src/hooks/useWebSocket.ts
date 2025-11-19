import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface TelemetryData {
  generation: number;
  bestFitness: number;
  avgFitness: number;
  worstFitness: number;
  diversity: number;
  evaluationsPerSecond?: number;
  constraintViolations?: number;
}

interface SolutionData {
  genome: number[];
  fitness: number;
  generation: number;
  constraintViolations?: number;
}

interface UseWebSocketOptions {
  runId: number;
  onTelemetry?: (data: TelemetryData) => void;
  onSolution?: (data: SolutionData) => void;
  onRunStatus?: (status: 'running' | 'paused' | 'stopped' | 'completed') => void;
}

export function useWebSocket({ runId, onTelemetry, onSolution, onRunStatus }: UseWebSocketOptions) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Connect to WebSocket server
    const socket = io({
      path: '/api/socket.io',
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('[WebSocket] Connected');
      setConnected(true);
      socket.emit('join-run', runId);
    });

    socket.on('disconnect', () => {
      console.log('[WebSocket] Disconnected');
      setConnected(false);
    });

    socket.on('telemetry', (data: TelemetryData) => {
      onTelemetry?.(data);
    });

    socket.on('solution', (data: SolutionData) => {
      onSolution?.(data);
    });

    socket.on('run-status', ({ status }: { status: 'running' | 'paused' | 'stopped' | 'completed' }) => {
      onRunStatus?.(status);
    });

    return () => {
      socket.emit('leave-run', runId);
      socket.disconnect();
    };
  }, [runId, onTelemetry, onSolution, onRunStatus]);

  return { connected, socket: socketRef.current };
}
