import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import LandingScreen from './src/screens/landing-screen';

export default function App() {
  return (
    <SafeAreaProvider style={styles.container}>
      <LandingScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
