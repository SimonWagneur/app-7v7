import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { View, StyleSheet, PanResponder } from "react-native";

const STROKE_COLOR = "#ffd54f";
const STROKE_WIDTH = 3;
const JUMP_WARN_PX = 80; // seuil pour logguer les sauts anormaux

function Segment({ from, to, index }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.sqrt(dx * dx + dy * dy) || 0.0001;
  const angle = Math.atan2(dy, dx);
  return (
    <View
      key={index}
      pointerEvents="none"
      style={[
        styles.segment,
        {
          left: from.x,
          top: from.y,
          width: length,
          transform: [{ rotate: `${angle}rad` }],
        },
      ]}
    />
  );
}

const DrawingLayer = forwardRef(function DrawingLayer({ isDrawingMode }, ref) {
  const [paths, setPaths] = useState([]);
  const currentPath = useRef([]);
  const activePathIndexRef = useRef(-1);
  const clearedByCommandRef = useRef(false);
  const prevPathsLenRef = useRef(0);

  useEffect(() => {
    if (paths.length < prevPathsLenRef.current && !clearedByCommandRef.current) {
      console.log("DL WARNING: paths length decreased unexpectedly", {
        from: prevPathsLenRef.current,
        to: paths.length,
      });
    }
    prevPathsLenRef.current = paths.length;
    clearedByCommandRef.current = false;
  }, [paths.length]);

  useImperativeHandle(ref, () => ({
    clearDrawings() {
      console.log("DL CLEAR by command");
      clearedByCommandRef.current = true;
      setPaths([]);
      currentPath.current = [];
      activePathIndexRef.current = -1;
    },
  }));

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !!isDrawingMode,
        onMoveShouldSetPanResponder: () => !!isDrawingMode,
        onStartShouldSetPanResponderCapture: () => !!isDrawingMode,
        onMoveShouldSetPanResponderCapture: () => !!isDrawingMode,

        onPanResponderGrant: (evt) => {
          if (!isDrawingMode) return;
          const { locationX, locationY, pageX, pageY, touches, target } = evt.nativeEvent;
          console.log("DRAW GRANT", {
            isDrawingMode,
            locationX,
            locationY,
            pageX,
            pageY,
            touchesLen: Array.isArray(touches) ? touches.length : undefined,
            target,
            pathsLen: paths.length,
          });
          const newPath = [{ x: locationX, y: locationY }];
          currentPath.current = newPath;
          setPaths((prev) => {
            const next = [...prev, newPath];
            activePathIndexRef.current = prev.length; // index of the path we just appended
            console.log("DL ADD PATH", { newIndex: activePathIndexRef.current, total: next.length });
            return next;
          });
        },

        onPanResponderMove: (evt) => {
          if (!isDrawingMode || currentPath.current.length === 0) return;
          const { locationX, locationY, pageX, pageY, touches, target } = evt.nativeEvent;
          const lastPoint = currentPath.current[currentPath.current.length - 1];
          const dx = locationX - lastPoint.x;
          const dy = locationY - lastPoint.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > JUMP_WARN_PX) {
            console.log("DRAW MOVE JUMP DETECTED", {
              from: lastPoint,
              to: { x: locationX, y: locationY },
              dx,
              dy,
              dist,
              pageX,
              pageY,
              touchesLen: Array.isArray(touches) ? touches.length : undefined,
              target,
            });
          }
          console.log("DRAW MOVE", {
            add: { x: locationX, y: locationY },
            prevLen: currentPath.current.length,
            pathsLen: paths.length,
          });
          const idx = activePathIndexRef.current;
          if (idx < 0) {
            console.log("DL WARNING: move with no active path");
            return;
          }
          const nextPath = [...currentPath.current, { x: locationX, y: locationY }];
          currentPath.current = nextPath;
          setPaths((prev) => {
            const copy = prev.slice();
            const beforeLen = copy[idx]?.length ?? 0;
            copy[idx] = nextPath;
            console.log("DL UPDATE PATH", { idx, beforeLen, afterLen: nextPath.length });
            return copy;
          });
        },

        onPanResponderRelease: (evt) => {
          if (!isDrawingMode) return;
          const { locationX, locationY, pageX, pageY, touches, target } = evt.nativeEvent || {};
          console.log("DRAW RELEASE", {
            lastLen: currentPath.current.length,
            lastPoint: currentPath.current[currentPath.current.length - 1],
            locationX,
            locationY,
            pageX,
            pageY,
            touchesLen: Array.isArray(touches) ? touches.length : undefined,
            target,
            totalPaths: paths.length,
          });
          currentPath.current = [];
          activePathIndexRef.current = -1;
        },

        onPanResponderTerminate: (evt) => {
          if (!isDrawingMode) return;
          const { locationX, locationY, pageX, pageY, touches, target } = evt.nativeEvent || {};
          console.log("DRAW TERMINATE", {
            lastLen: currentPath.current.length,
            lastPoint: currentPath.current[currentPath.current.length - 1],
            locationX,
            locationY,
            pageX,
            pageY,
            touchesLen: Array.isArray(touches) ? touches.length : undefined,
            target,
            totalPaths: paths.length,
          });
          currentPath.current = [];
          activePathIndexRef.current = -1;
        },

        onPanResponderTerminationRequest: () => true,
      }),
    [isDrawingMode, paths.length]
  );

  return (
    <View
      pointerEvents={isDrawingMode ? "box-only" : "none"}
      style={StyleSheet.absoluteFill}
      {...panResponder.panHandlers}
    >
      <View pointerEvents="none" style={styles.layer}>
        {paths.map((path, pathIndex) => (
          <View key={pathIndex} pointerEvents="none" style={styles.pathContainer}>
            {path.map((point, i) => {
              if (i === 0) return null;
              return <Segment key={i} index={i} from={path[i - 1]} to={point} />;
            })}
          </View>
        ))}
      </View>
    </View>
  );
});

export default DrawingLayer;

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
  },
  pathContainer: {
    position: "absolute",
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
  },
  segment: {
    position: "absolute",
    height: STROKE_WIDTH,
    backgroundColor: STROKE_COLOR,
    borderRadius: STROKE_WIDTH / 2,
  },
});
