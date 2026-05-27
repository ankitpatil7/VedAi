import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAssessmentStore } from '../store/useAssessmentStore';
const getBaseUrl = () => {
  if (typeof window === 'undefined') return 'http://localhost:5000';
  if (process.env.NEXT_PUBLIC_SOCKET_URL) return process.env.NEXT_PUBLIC_SOCKET_URL;
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/api$/, '');
  }
  return window.location.origin.includes('localhost') ? 'http://localhost:5000' : window.location.origin;
};

const SOCKET_URL = getBaseUrl();

export const useSocket = (assignmentId: string | undefined) => {
  const {
    socketConnected,
    setSocketConnected,
    setGenerationStatus,
    addProgressMessage,
    fetchResult,
    fetchAssignments,
  } = useAssessmentStore();

  // Socket Connection Effect
  useEffect(() => {
    if (!assignmentId) return;

    console.log(`Connecting to Socket.IO at ${SOCKET_URL}`);
    let socket: Socket | null = null;
    
    try {
      socket = io(SOCKET_URL, {
        reconnectionAttempts: 3,
        timeout: 5000,
      });

      socket.on('connect', () => {
        console.log('Socket.IO connection established.');
        setSocketConnected(true);
        socket?.emit('join-assignment', assignmentId);
      });

      socket.on('disconnect', () => {
        console.log('Socket.IO connection lost.');
        setSocketConnected(false);
      });

      socket.on('generation-started', (data) => {
        setGenerationStatus('processing');
        addProgressMessage(data.message);
      });

      socket.on('generation-progress', (data) => {
        setGenerationStatus('processing');
        addProgressMessage(data.message);
      });

      socket.on('generation-completed', (data) => {
        setGenerationStatus('completed');
        addProgressMessage(data.message);
        fetchResult(assignmentId);
        fetchAssignments();
      });

      socket.on('generation-failed', (data) => {
        setGenerationStatus('failed');
        addProgressMessage(data.message);
      });
    } catch (err) {
      console.warn('Socket initialization failed, using polling fallback.', err);
      setSocketConnected(false);
    }

    return () => {
      if (socket) {
        console.log(`Leaving assignment room and disconnecting socket for ${assignmentId}`);
        socket.emit('leave-assignment', assignmentId);
        socket.disconnect();
      }
    };
  }, [assignmentId, setSocketConnected, setGenerationStatus, addProgressMessage, fetchResult, fetchAssignments]);

  // Polling Fallback Effect
  useEffect(() => {
    if (!assignmentId) return;
    
    let pollInterval: NodeJS.Timeout | null = null;

    if (!socketConnected) {
      console.log('Socket.IO offline. Starting HTTP polling fallback...');
      let attempts = 0;
      
      pollInterval = setInterval(async () => {
        attempts++;
        try {
          const response = await fetch(`${SOCKET_URL}/api/result/${assignmentId}`);
          if (response.ok) {
            const data = await response.json();
            const { assignment } = data;
            
            if (assignment) {
              if (assignment.status === 'completed') {
                setGenerationStatus('completed');
                addProgressMessage('Assessment generated successfully (via serverless fallback)!');
                fetchResult(assignmentId);
                fetchAssignments();
                if (pollInterval) clearInterval(pollInterval);
              } else if (assignment.status === 'failed') {
                setGenerationStatus('failed');
                addProgressMessage('Generation failed during serverless execution.');
                if (pollInterval) clearInterval(pollInterval);
              } else {
                setGenerationStatus('processing');
                if (attempts === 1) {
                  addProgressMessage('Serverless generation queueing...');
                } else if (attempts % 3 === 0) {
                  addProgressMessage('Processing assessment items...');
                }
              }
            }
          }
        } catch (err) {
          console.error('Error polling status:', err);
        }
      }, 1500);
    }

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [assignmentId, socketConnected, setGenerationStatus, addProgressMessage, fetchResult, fetchAssignments]);
};
