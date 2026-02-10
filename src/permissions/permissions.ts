import { Platform } from 'react-native';
import { PERMISSIONS, type PermissionStatus } from 'react-native-permissions';

export const LOCATION_PERMISSIONS = {
  FOREGROUND: Platform.select({
    ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
    android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
  })!,
  BACKGROUND: Platform.select({
    ios: PERMISSIONS.IOS.LOCATION_ALWAYS,
    android: PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION,
  })!,
} as const;

// Defined locally to avoid runtime issues with RESULTS import from react-native-permissions
export const PERMISSION_STATUS: Record<string, PermissionStatus> = {
  GRANTED: 'granted',
  DENIED: 'denied',
  BLOCKED: 'blocked',
  UNAVAILABLE: 'unavailable',
  LIMITED: 'limited',
} as const;
