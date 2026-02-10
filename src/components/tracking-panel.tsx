import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useLocationTracker } from '../hooks/useLocationTracker';

const DISTANCE_STEPS = [0, 10, 20, 30, 40, 50];

export function TrackingPanel() {
  const [distanceFilter, setDistanceFilter] = useState(0);
  const { isTracking, location, error, toggle } = useLocationTracker({
    distanceFilter,
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Location Tracking</Text>

      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>
          {isTracking ? 'Tracking Active' : 'Tracking Off'}
        </Text>
        <Switch
          value={isTracking}
          onValueChange={toggle}
          trackColor={{ false: '#555', true: '#4CAF50' }}
          thumbColor="#fff"
        />
      </View>

      <View style={styles.sliderRow}>
        <Text style={styles.sliderLabel}>
          Distance Filter:{' '}
          <Text style={styles.sliderValue}>
            {distanceFilter === 0 ? 'None' : `${distanceFilter} m`}
          </Text>
        </Text>
        <View style={styles.steps}>
          {DISTANCE_STEPS.map(step => (
            <Pressable
              key={step}
              style={[
                styles.stepButton,
                distanceFilter === step && styles.stepButtonActive,
              ]}
              onPress={() => setDistanceFilter(step)}
              disabled={isTracking}
            >
              <Text
                style={[
                  styles.stepText,
                  distanceFilter === step && styles.stepTextActive,
                  isTracking && styles.stepTextDisabled,
                ]}
              >
                {step === 0 ? '0' : step}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {location && (
        <View style={styles.locationCard}>
          <LocationRow label="Latitude" value={location.latitude.toFixed(6)} />
          <LocationRow
            label="Longitude"
            value={location.longitude.toFixed(6)}
          />
          <LocationRow
            label="Accuracy"
            value={`${location.accuracy.toFixed(1)} m`}
          />
          <LocationRow
            label="Altitude"
            value={`${location.altitude.toFixed(1)} m`}
          />
          <LocationRow
            label="Speed"
            value={`${Math.max(0, location.speed).toFixed(1)} m/s`}
          />
          <LocationRow
            label="Updated"
            value={new Date(location.timestamp).toLocaleTimeString()}
          />
        </View>
      )}

      {isTracking && !location && !error && (
        <Text style={styles.waiting}>Waiting for location...</Text>
      )}
    </View>
  );
}

function LocationRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.dataRow}>
      <Text style={styles.dataLabel}>{label}</Text>
      <Text style={styles.dataValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#222',
    borderRadius: 12,
    marginTop: 16,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1c1c1e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  toggleLabel: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: '#3a1b1b',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#F44336',
    fontSize: 14,
  },
  locationCard: {
    backgroundColor: '#1c1c1e',
    borderRadius: 12,
    padding: 16,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  dataLabel: {
    color: '#aaa',
    fontSize: 15,
  },
  dataValue: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  sliderRow: {
    backgroundColor: '#1c1c1e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sliderLabel: {
    color: '#aaa',
    fontSize: 15,
    marginBottom: 12,
  },
  sliderValue: {
    color: '#fff',
    fontWeight: '600',
  },
  steps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    marginHorizontal: 3,
    borderRadius: 8,
    backgroundColor: '#333',
  },
  stepButtonActive: {
    backgroundColor: '#0A84FF',
  },
  stepText: {
    color: '#aaa',
    fontSize: 14,
    fontWeight: '600',
  },
  stepTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  stepTextDisabled: {
    opacity: 0.4,
  },
  waiting: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
