import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import api from './api';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

let messagingInstance = null;
let foregroundListenerBound = false;
let lastAttemptedUserId = null;

async function getMessagingClient() {
  if (typeof window === 'undefined') return null;
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) return null;

  const supported = await isSupported().catch(() => false);
  if (!supported) return null;

  if (!messagingInstance) {
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    messagingInstance = getMessaging(app);
  }
  return messagingInstance;
}

export async function registerAdminFcmToken(userId, options = {}) {
  if (!userId || typeof window === 'undefined') return null;
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return null;
  if (!options.promptUser && lastAttemptedUserId === userId) return null;

  lastAttemptedUserId = userId;

  try {
    const messaging = await getMessagingClient();
    if (!messaging) return null;

    let permission = Notification.permission;
    if (permission === 'default' && options.promptUser) {
      permission = await Notification.requestPermission();
    }
    if (permission !== 'granted') {
      return null;
    }

    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    const readyRegistration = await navigator.serviceWorker.ready;
    const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

    const token = await getToken(
      messaging,
      vapidKey
        ? { vapidKey, serviceWorkerRegistration: readyRegistration || registration }
        : { serviceWorkerRegistration: readyRegistration || registration }
    );

    if (!token) return null;

    const cachedKey = `fcm_token_user_${userId}`;
    if (localStorage.getItem(cachedKey) !== token) {
      await api.post('/notifications/fcm-token', { token });
      localStorage.setItem(cachedKey, token);
      localStorage.setItem('fcm_active_token', token);
    }

    if (!foregroundListenerBound) {
      foregroundListenerBound = true;
      onMessage(messaging, () => {
        // Foreground notifications are handled by Socket.io when online
      });
    }

    return token;
  } catch (error) {
    console.warn('[FCM] Could not register admin FCM token:', error?.message || error);
    return null;
  }
}

export async function unregisterAdminFcmToken() {
  lastAttemptedUserId = null;
  const token = localStorage.getItem('fcm_active_token');
  if (!token) return;
  try {
    await api.delete('/notifications/fcm-token', { data: { token } });
  } catch (_err) {
    // Ignore errors during logout cleanup
  } finally {
    localStorage.removeItem('fcm_active_token');
  }
}
