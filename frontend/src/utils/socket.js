import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
});

socket.on('connect', () => {
  console.log('🔌 WebSocket connected');
});

socket.on('disconnect', () => {
  console.log('🔌 WebSocket disconnected');
});

export default socket;
