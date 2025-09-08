import { View, StyleSheet } from "react-native";

const Pitch = () => {
  return (
    <View style={styles.pitch}>
      <View style={styles.halfLine} />
      <View style={styles.centerCircle} />
      <View style={styles.centerDot} />
      <View style={[styles.box, { top: 0 }]} />
      <View style={[styles.box, { bottom: 0 }]} />
      <View style={[styles.smallBox, { top: 0 }]} />
      <View style={[styles.smallBox, { bottom: 0 }]} />
      <View style={[styles.penaltyDot, { top: "12%" }]} />
      <View style={[styles.penaltyDot, { bottom: "12%" }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  pitch: {
    flex: 1,
    backgroundColor: "#1e7a1e",
    borderWidth: 3,
    borderColor: "#ffffff",
    borderRadius: 18,
    position: "relative",
  },
  halfLine: {
    position: "absolute",
    top: "50%",
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#ffffff",
  },
  centerCircle: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: "#ffffff",
    left: "50%",
    top: "50%",
    marginLeft: -60,
    marginTop: -60,
  },
  centerDot: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ffffff",
    left: "50%",
    top: "50%",
    marginLeft: -3,
    marginTop: -3,
  },
  box: {
    position: "absolute",
    left: "18%",
    right: "18%",
    height: "18%",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  smallBox: {
    position: "absolute",
    left: "32%",
    right: "32%",
    height: "07%",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  penaltyDot: {
    position: "absolute",
    left: "50%",
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ffffff",
    marginLeft: -3,
  },
});

export default Pitch;