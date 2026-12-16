import { colors } from "./colors";

export const designSystem = {
  colors,
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  shadows: {
    sm: {
      shadowColor: colors.text,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 2,
    },
    md: {
      shadowColor: colors.text,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: colors.text,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 8,
    },
  },
  typography: {
    h1: { fontSize: 28, fontWeight: "800" as const, lineHeight: 34, color: colors.text },
    h2: { fontSize: 22, fontWeight: "800" as const, lineHeight: 28, color: colors.text },
    h3: { fontSize: 18, fontWeight: "700" as const, lineHeight: 24, color: colors.text },
    bodyBold: { fontSize: 15, fontWeight: "700" as const, lineHeight: 20, color: colors.text },
    body: { fontSize: 14, fontWeight: "400" as const, lineHeight: 20, color: colors.text },
    caption: { fontSize: 12, fontWeight: "500" as const, lineHeight: 16, color: colors.muted },
    button: { fontSize: 15, fontWeight: "700" as const, color: colors.white },
  },
};
