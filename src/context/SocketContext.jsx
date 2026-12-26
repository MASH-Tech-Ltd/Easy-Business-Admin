import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { registerAdminFcmToken, unregisterAdminFcmToken } from '../utils/fcm';
import FcmPermissionPrompt from '../components/FcmPermissionPrompt';

const SocketContext = createContext({
  socket: null,
  isConnected: false,
});

let globalSocket = null;
let currentJoinedUserId = null;

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(globalSocket);
  const [isConnected, setIsConnected] = useState(globalSocket?.connected || false);
  const [activeUserId, setActiveUserId] = useState(null);

  useEffect(() => {
    const checkAuthAndConnect = () => {
      const storedUser = localStorage.getItem('user');

      if (!storedUser) {
        if (globalSocket) {
          globalSocket.disconnect();
          globalSocket.close();
          globalSocket = null;
        }
        if (currentJoinedUserId) {
          unregisterAdminFcmToken();
        }
        currentJoinedUserId = null;
        setActiveUserId(null);
        setSocket(null);
        setIsConnected(false);
        return;
      }

      let user = null;
      try {
        user = JSON.parse(storedUser);
      } catch (e) {}
      setActiveUserId(user?._id ? String(user._id) : null);

      if (currentJoinedUserId && currentJoinedUserId !== user?._id) {
        if (globalSocket) {
          globalSocket.disconnect();
          globalSocket.close();
          globalSocket = null;
        }
        currentJoinedUserId = null;
      }

      if (!globalSocket) {
        globalSocket = io('/', {
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: Infinity,
          reconnectionDelay: 1000,
        });
      }

      const currentSocket = globalSocket;
      if (!currentSocket.connected) {
        currentSocket.connect();
      }

      setSocket(currentSocket);

      const joinRooms = () => {
        if (!user?._id) return;
        if (currentJoinedUserId !== user._id) {
          currentJoinedUserId = user._id;
          currentSocket.emit('join_user_room', user._id);
          registerAdminFcmToken(user._id);
        }
      };

      const onConnect = () => {
        setIsConnected(true);
        joinRooms();
      };

      const onDisconnect = () => {
        setIsConnected(false);
        currentJoinedUserId = null;
      };

      if (currentSocket.connected) {
        setIsConnected(true);
        joinRooms();
      }

      const onUserAvatarUpdated = (payload) => {
        if (payload?.avatar && typeof window !== 'undefined') {
          try {
            const raw = localStorage.getItem('user');
            if (raw) {
              const parsed = JSON.parse(raw);
              if (!payload.userId || String(parsed._id) === String(payload.userId)) {
                parsed.avatar = payload.avatar;
                localStorage.setItem('user', JSON.stringify(parsed));
                window.dispatchEvent(new Event('profileUpdated'));
              }
            }
          } catch {}
        }
      };

      currentSocket.off('connect', onConnect);
      currentSocket.off('disconnect', onDisconnect);
      currentSocket.off('user_avatar_updated', onUserAvatarUpdated);
      currentSocket.on('connect', onConnect);
      currentSocket.on('disconnect', onDisconnect);
      currentSocket.on('user_avatar_updated', onUserAvatarUpdated);
    };

    checkAuthAndConnect();

    const interval = setInterval(checkAuthAndConnect, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
      <FcmPermissionPrompt userId={activeUserId} />
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
