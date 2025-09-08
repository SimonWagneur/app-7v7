import { SafeAreaView, StatusBar } from "react-native";
import TacticsScreen from "./src/screens/TacticsScreen";

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0b3d0b" }}>
      <StatusBar barStyle="light-content" />
      <TacticsScreen />
    </SafeAreaView>
  );
}
