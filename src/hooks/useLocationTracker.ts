import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type LocationUpdate,
  DISTANCE_FILTER_NONE,
  onLocationUpdate,
  onLocationError,
  startTracking,
  stopTracking,
  LocationTrackerOptions,
} from '../modules/LocationTrackerModule';

export function useLocationTracker({
  distanceFilter = DISTANCE_FILTER_NONE,
}: LocationTrackerOptions = {}) {
  const [isTracking, setIsTracking] = useState(false);
  const [location, setLocation] = useState<LocationUpdate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const trackingRef = useRef(false);

  useEffect(() => {
    const locationSub = onLocationUpdate(loc => {
      setLocation(loc);
      setError(null);
    });

    const errorSub = onLocationError(err => {
      setError(err.message);
    });

    return () => {
      locationSub.remove();
      errorSub.remove();
    };
  }, []);

  const toggle = useCallback(() => {
    if (trackingRef.current) {
      stopTracking();
      trackingRef.current = false;
      setIsTracking(false);
    } else {
      startTracking(distanceFilter);
      trackingRef.current = true;
      setIsTracking(true);
      setError(null);
    }
  }, [distanceFilter]);

  return { isTracking, location, error, toggle };
}
