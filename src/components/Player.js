import { View, Text, StyleSheet, PanResponder } from "react-native";
import { useEffect, useMemo, useRef } from "react";

const RADIUS = 20;
const LONG_PRESS_MS = 600;
const MOVE_SLOP = 8;

export default function Player({ number, color, x, y, onMove, onRelease, onLongPress }) {
  // Ref qui contient TOUJOURS la dernière position (mise à jour à chaque render)
  const latestPos = useRef({ x, y });
  useEffect(() => {
    latestPos.current = { x, y };
  }, [x, y]);

  // Point de départ du drag
  const dragStart = useRef({ x: 0, y: 0 });
  const longPressTimerRef = useRef(null);
  const longPressTriggeredRef = useRef(false);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,

        onPanResponderGrant: (evt) => {
          // On fige le point de départ avec la VRAIE dernière position
          dragStart.current = { ...latestPos.current };
          // Debug utile
          // console.log('DÉBUT DU DRAG :', {
          //   x: dragStart.current.x, y: dragStart.current.y,
          //   event: { pageX: evt.nativeEvent.pageX, pageY: evt.nativeEvent.pageY }
          // });
          longPressTriggeredRef.current = false;
          if (longPressTimerRef.current) {
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
          }
          if (onLongPress) {
            longPressTimerRef.current = setTimeout(() => {
              longPressTriggeredRef.current = true;
              onLongPress();
            }, LONG_PRESS_MS);
          }
        },

        onPanResponderMove: (_evt, gesture) => {
          if (longPressTriggeredRef.current) {
            return;
          }
          if (
            Math.abs(gesture.dx) > MOVE_SLOP ||
            Math.abs(gesture.dy) > MOVE_SLOP
          ) {
            if (longPressTimerRef.current) {
              clearTimeout(longPressTimerRef.current);
              longPressTimerRef.current = null;
            }
          }
          const newX = dragStart.current.x + gesture.dx;
          const newY = dragStart.current.y + gesture.dy;
          onMove?.({ x: newX, y: newY });
        },

        onPanResponderRelease: (_evt, gesture) => {
          if (longPressTimerRef.current) {
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
          }
          if (longPressTriggeredRef.current) {
            longPressTriggeredRef.current = false;
            return;
          }
          const finalX = dragStart.current.x + gesture.dx;
          const finalY = dragStart.current.y + gesture.dy;
          onMove?.({ x: finalX, y: finalY });
          onRelease?.({ x: finalX, y: finalY });
        },

        // Si le gesture est interrompu (ex: appel, multitouch…),
        // on commit quand même la position actuelle
        onPanResponderTerminate: (_evt, gesture) => {
          if (longPressTimerRef.current) {
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
          }
          if (longPressTriggeredRef.current) {
            longPressTriggeredRef.current = false;
            return;
          }
          const finalX = dragStart.current.x + gesture.dx;
          const finalY = dragStart.current.y + gesture.dy;
          onMove?.({ x: finalX, y: finalY });
          onRelease?.({ x: finalX, y: finalY });
        },

        onPanResponderTerminationRequest: () => true,
      }),
    [] // important: les handlers lisent latestPos/dragStart via .current, pas besoin de recréer
  );

  return (
    <View
      {...panResponder.panHandlers}
      style={[
        styles.player,
        {
          backgroundColor: color,
          left: x - RADIUS,
          top: y - RADIUS,
        },
      ]}
    >
      <Text style={styles.number}>{number}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  player: {
    position: "absolute",
    width: RADIUS * 2,
    height: RADIUS * 2,
    borderRadius: RADIUS,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  number: {
    color: "#fff",
    fontWeight: "bold",
  },
});
