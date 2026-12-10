export const availableComponents = {
  card: {
    name: "Card",
    preview: function ({ children }) {
      return {
        display: "flex",
        flexDirection: "column",
      };
    },
  },
};

export const cardThemes = {
  solid: {
    background: "#fff",
    color: "#1a1a1a",
    description: "Solid background",
  },
  glass: {
    background: "rgba(255, 255, 255, 0.1)",
    color: "#e6edf3",
    backdropFilter: "blur(10px)",
    description: "Glassmorphism",
  },
};

export const cardBorders = {
  solid: {
    border: "1px solid #e0e0e0",
    description: "Solid border",
  },
  dashed: {
    border: "1px dashed #888",
    description: "Dashed border",
  },
  none: {
    border: "none",
    description: "No border",
  },
};

export const cardShadows = {
  sm: "0 1px 2px rgba(0,0,0,0.05)",
  md: "0 4px 6px rgba(0,0,0,0.1)",
  lg: "0 10px 15px rgba(0,0,0,0.1)",
  xl: "0 20px 25px rgba(0,0,0,0.15)",
};