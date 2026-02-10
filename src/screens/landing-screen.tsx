import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PermissionsPanel } from '../components/permissions-panel';
import { TrackingPanel } from '../components/tracking-panel';
import { usePermissions } from '../permissions/usePermissions';

export default function LandingScreen() {
  const { allGranted } = usePermissions();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {allGranted && <TrackingPanel />}
        <PermissionsPanel />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    gap: 12,
  },
});
