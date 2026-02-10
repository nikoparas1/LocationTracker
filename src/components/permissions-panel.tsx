import React from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { type PermissionStatus } from 'react-native-permissions';
import { PERMISSION_STATUS } from '../permissions/permissions';
import {
  usePermissions,
  type PermissionStep,
} from '../permissions/usePermissions';

function statusLabel(status: PermissionStatus | null): string {
  switch (status) {
    case PERMISSION_STATUS.GRANTED:
      return 'Granted';
    case PERMISSION_STATUS.DENIED:
      return 'Not yet requested';
    case PERMISSION_STATUS.BLOCKED:
      return 'Blocked — change in Settings';
    case PERMISSION_STATUS.UNAVAILABLE:
      return 'Unavailable on this device';
    case PERMISSION_STATUS.LIMITED:
      return 'Limited';
    default:
      return 'Checking...';
  }
}

function statusColor(status: PermissionStatus | null): string {
  switch (status) {
    case PERMISSION_STATUS.GRANTED:
      return '#4CAF50';
    case PERMISSION_STATUS.BLOCKED:
      return '#F44336';
    case PERMISSION_STATUS.UNAVAILABLE:
      return '#9E9E9E';
    default:
      return '#FF9800';
  }
}

function PermissionRow({
  label,
  status,
  step,
  currentStep,
  onRequest,
  onOpenSettings,
}: {
  label: string;
  status: PermissionStatus | null;
  step: PermissionStep;
  currentStep: PermissionStep;
  onRequest: () => void;
  onOpenSettings: () => void;
}) {
  const isActive = step === currentStep;
  const isGranted = status === PERMISSION_STATUS.GRANTED;
  const isBlocked = status === PERMISSION_STATUS.BLOCKED;
  const isUnavailable = status === PERMISSION_STATUS.UNAVAILABLE;
  const needsRequest =
    status === PERMISSION_STATUS.DENIED || status === PERMISSION_STATUS.LIMITED;

  const showRequestButton = isActive && !isGranted && needsRequest;
  const showSettingsButton = isActive && isBlocked;

  return (
    <View style={styles.row}>
      <View style={styles.rowHeader}>
        <View
          style={[styles.statusDot, { backgroundColor: statusColor(status) }]}
        />
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Text style={[styles.statusText, { color: statusColor(status) }]}>
        {statusLabel(status)}
      </Text>
      {showRequestButton && (
        <TouchableOpacity style={styles.button} onPress={onRequest}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      )}
      {showSettingsButton && (
        <TouchableOpacity
          style={[styles.button, styles.settingsButton]}
          onPress={onOpenSettings}
        >
          <Text style={styles.buttonText}>Open Settings</Text>
        </TouchableOpacity>
      )}
      {!isActive && !isGranted && !isUnavailable && (
        <Text style={styles.hint}>
          Grant "{Platform.OS === 'ios' ? 'While In Use' : 'Foreground'}" first
        </Text>
      )}
    </View>
  );
}

export function PermissionsPanel() {
  const {
    foreground,
    background,
    loading,
    currentStep,
    allGranted,
    requestForeground,
    requestBackground,
    openSettings,
  } = usePermissions();

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Location Permissions</Text>
      {allGranted ? (
        <View style={styles.successBanner}>
          <Text style={styles.successText}>
            All location permissions granted
          </Text>
        </View>
      ) : (
        <Text style={styles.subtitle}>
          This app requires location access to track your position. Please grant
          the permissions below.
        </Text>
      )}

      <PermissionRow
        label={Platform.OS === 'ios' ? 'While Using the App' : 'Fine Location'}
        status={foreground}
        step="foreground"
        currentStep={currentStep}
        onRequest={requestForeground}
        onOpenSettings={openSettings}
      />

      <PermissionRow
        label={Platform.OS === 'ios' ? 'Always Allow' : 'Background Location'}
        status={background}
        step="background"
        currentStep={currentStep}
        onRequest={requestBackground}
        onOpenSettings={openSettings}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#222',
    borderRadius: 12,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#aaa',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 32,
  },
  row: {
    backgroundColor: '#1c1c1e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  rowLabel: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  statusText: {
    fontSize: 13,
    marginBottom: 12,
    marginLeft: 20,
  },
  button: {
    backgroundColor: '#0A84FF',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  settingsButton: {
    backgroundColor: '#FF9500',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  hint: {
    color: '#666',
    fontSize: 13,
    fontStyle: 'italic',
  },
  successBanner: {
    backgroundColor: '#1b3a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    alignItems: 'center',
  },
  successText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
});
