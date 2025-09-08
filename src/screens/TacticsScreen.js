import { useState, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Pitch from "../components/Pitch";
import Player from "../components/Player";
import DrawingLayer from "../components/DrawingLayer";

export default function TacticsScreen() {
  const PLAYER_RADIUS = 20;
  const [players, setPlayers] = useState([]);
  const [nextNumber, setNextNumber] = useState({ team1: 1, team2: 1 });
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const drawingRef = useRef(null);
  const [fieldSize, setFieldSize] = useState({ width: 0, height: 0 });
  const [teamColors, setTeamColors] = useState({
    team1: '#ff0000',  // Rouge pour l'équipe 1
    team2: '#0000ff',  // Bleu pour l'équipe 2
  });

  const handleAddPlayer = (teamId) => {
    const newPlayer = {
      id: `${teamId}_${teamId === 'team1' ? nextNumber.team1 : nextNumber.team2}`,
      number: teamId === 'team1' ? nextNumber.team1 : nextNumber.team2,
      teamId,
      x: teamId === 'team1' ? 100 : 200,  // Position initiale différente selon l'équipe
      y: 100,
    };

    setPlayers([...players, newPlayer]);
    setNextNumber({
      ...nextNumber,
      [teamId]: teamId === 'team1' ? nextNumber.team1 + 1 : nextNumber.team2 + 1,
    });
  };

  const handlePlayerMove = (position, playerId) => {
    setPlayers(prev => {
      const { width, height } = fieldSize;
      const hasSize = width > 0 && height > 0;
      const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

      const clampedX = hasSize ? clamp(position.x, PLAYER_RADIUS, width - PLAYER_RADIUS) : position.x;
      const clampedY = hasSize ? clamp(position.y, PLAYER_RADIUS, height - PLAYER_RADIUS) : position.y;

      return prev.map(p => (p.id === playerId ? { ...p, x: clampedX, y: clampedY } : p));
    });
  };

  const handleReset = () => {
    setPlayers([]);
    setNextNumber({ team1: 1, team2: 1 });
    setIsDrawingMode(false);
    drawingRef.current?.clearDrawings();
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Tactiques 7v7</Text>

      <View style={styles.controls}>
        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.teamButton, { backgroundColor: teamColors.team1 }]}
            onPress={() => handleAddPlayer('team1')}
          >
            <Text style={styles.buttonText}>+</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.teamButton, { backgroundColor: teamColors.team2 }]}
            onPress={() => handleAddPlayer('team2')}
          >
            <Text style={styles.buttonText}>+</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resetButton}
            onPress={handleReset}
          >
            <Text style={styles.buttonText}>🔄 Reset</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.rowCenter}>
          <TouchableOpacity
            style={[styles.drawingButton, isDrawingMode && styles.drawingButtonActive]}
            onPress={() => setIsDrawingMode(!isDrawingMode)}
          >
            <Text style={styles.buttonText}>{isDrawingMode ? '✏️ Arrêter le dessin' : '✏️ Dessiner'}</Text>
          </TouchableOpacity>

          {isDrawingMode && (
            <TouchableOpacity
              style={styles.drawingButton}
              onPress={() => drawingRef.current?.clearDrawings()}
            >
              <Text style={styles.buttonText}>🗑️ Effacer les dessins</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View
        style={styles.fieldWrapper}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setFieldSize({ width, height });
        }}
      >
        <Pitch />
        
        {players.map((player) => (
          <Player
            key={player.id}
            number={player.number}
            color={teamColors[player.teamId]}
            x={player.x}
            y={player.y}
            onMove={(pos) => handlePlayerMove(pos, player.id)}
            onRelease={(pos) => handlePlayerMove(pos, player.id)}
            onLongPress={() => {
              setPlayers(prev => prev.filter(p => p.id !== player.id));
            }}
          />
        ))}

        <DrawingLayer ref={drawingRef} isDrawingMode={isDrawingMode} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0b3d0b",
    paddingTop: 16,
    paddingHorizontal: 12,
    gap: 12,
  },
  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  controls: {
    paddingVertical: 10,
    gap: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    gap: 10,
  },
  rowCenter: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  addButton: {
    padding: 10,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
  },
  teamButton: {
    padding: 12,
    borderRadius: 8,
    minWidth: 50,
    alignItems: "center",
  },
  resetButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#d32f2f",
    minWidth: 100,
    alignItems: "center",
  },
  drawingButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#666",
    minWidth: 160,
    alignItems: "center",
  },
  drawingButtonActive: {
    backgroundColor: "#f90",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  fieldWrapper: {
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
  },
});