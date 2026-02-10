import { NativeEventEmitter } from 'react-native';
import NativeLocationTrackerModule from '../../specs/NativeLocationTrackerModule';

export interface LocationUpdate {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude: number;
  altitudeAccuracy: number;
  speed: number;
  heading: number;
  timestamp: number;
}

export interface LocationError {
  message: string;
}

export interface LocationTrackerOptions {
  distanceFilter?: number;
}

let emitter: NativeEventEmitter | null = null;

function getEmitter(): NativeEventEmitter {
  if (!emitter) {
    emitter = new NativeEventEmitter(NativeLocationTrackerModule);
  }
  return emitter;
}

export const DISTANCE_FILTER_NONE = -1;

export function startTracking(
  distanceFilter: number = DISTANCE_FILTER_NONE,
): void {
  NativeLocationTrackerModule.startTracking(distanceFilter);
}

export function stopTracking(): void {
  NativeLocationTrackerModule.stopTracking();
}

export function onLocationUpdate(callback: (location: LocationUpdate) => void) {
  return getEmitter().addListener('onLocationUpdate', callback);
}

export function onLocationError(callback: (error: LocationError) => void) {
  return getEmitter().addListener('onLocationError', callback);
}
