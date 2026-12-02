import { SafeAreaView } from "react-native-safe-area-context";
import HomeHeader from "../../components/HomeHeader";
import Timeline from "../../components/Timeline";

export default function HomeScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <HomeHeader />
      <Timeline />
    </SafeAreaView>
  );
}
