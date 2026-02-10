import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import {
  check,
  request,
  type PermissionStatus,
} from 'react-native-permissions';
import { LOCATION_PERMISSIONS, PERMISSION_STATUS } from './permissions';

export type PermissionStep = 'foreground' | 'background';

export interface PermissionsState {
  foreground: PermissionStatus | null;
  background: PermissionStatus | null;
  loading: boolean;
}

export function usePermissions() {
  const [state, setState] = useState<PermissionsState>({
    foreground: null,
    background: null,
    loading: true,
  });

  const checkPermissions = useCallback(async () => {
    const foreground = await check(LOCATION_PERMISSIONS.FOREGROUND);
    const background = await check(LOCATION_PERMISSIONS.BACKGROUND);
    setState({ foreground, background, loading: false });
  }, []);

  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  // Re-check when app returns to foreground (user may have changed settings)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        checkPermissions();
      }
    });
    return () => subscription.remove();
  }, [checkPermissions]);

  const requestForeground = useCallback(async () => {
    const result = await request(LOCATION_PERMISSIONS.FOREGROUND);
    await checkPermissions();
    return result;
  }, [checkPermissions]);

  const requestBackground = useCallback(async () => {
    const result = await request(LOCATION_PERMISSIONS.BACKGROUND);
    await checkPermissions();
    return result;
  }, [checkPermissions]);

  const currentStep: PermissionStep =
    state.foreground === PERMISSION_STATUS.GRANTED ? 'background' : 'foreground';

  const allGranted =
    state.foreground === PERMISSION_STATUS.GRANTED &&
    state.background === PERMISSION_STATUS.GRANTED;

  const isBlocked = (step: PermissionStep): boolean => {
    const status = step === 'foreground' ? state.foreground : state.background;
    return status === PERMISSION_STATUS.BLOCKED;
  };

  return {
    ...state,
    currentStep,
    allGranted,
    isBlocked,
    requestForeground,
    requestBackground,
    openSettings: Linking.openSettings,
    checkPermissions,
  };
}
