import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View, ViewStyle } from "react-native";
import { colors } from "../theme/colors";

type Props = {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
};

export const LoadingSkeleton: React.FC<Props> = ({
  width = "100%",
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width: width as any, height, borderRadius, opacity },
        style,
      ]}
    />
  );
};

export const PropertyCardSkeleton: React.FC = () => (
  <View style={styles.cardSkeleton}>
    <LoadingSkeleton height={170} borderRadius={14} style={{ marginBottom: 12 }} />
    <LoadingSkeleton width="75%" height={18} style={{ marginBottom: 8 }} />
    <LoadingSkeleton width="50%" height={14} style={{ marginBottom: 12 }} />
    <View style={{ flexDirection: "row", gap: 12 }}>
      <LoadingSkeleton width={60} height={14} />
      <LoadingSkeleton width={60} height={14} />
      <LoadingSkeleton width={60} height={14} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.border,
  },
  cardSkeleton: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
