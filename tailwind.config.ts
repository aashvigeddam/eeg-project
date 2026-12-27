import type { Config } from "tailwindcss";

// Navy and white only. Every tint is a step toward or away from navy.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#050B1C", // hero top, primary text
        deep: "#0A1A3F", // hero middle, active switch
        navy: "#14306B", // primary marks, focus ring
        slate: "#55648A", // secondary text (5.9:1 on white)
        muted: "#7A89AB", // outlined marks, axes (3.5:1 on white)
        mist: "#DCE4F2", // hairlines, gridlines
        wash: "#F4F7FC", // track fills, switch ground
      },
      fontFamily: {
        // Text, interface and data: Figtree (open, slightly rounded, tabular figures).
        sans: ["Figtree", "ui-sans-serif", "system-ui", "sans-serif"],
        // Section headings only: Source Serif 4 at its display optical size.
        display: ["'Source Serif 4'", "Georgia", "'Times New Roman'", "serif"],
      },
      fontSize: {
        // 1.25 modular scale
        xs: ["13px", { lineHeight: "1.45" }],
        sm: ["15px", { lineHeight: "1.5" }],
        base: ["17px", { lineHeight: "1.6" }],
        lg: ["21px", { lineHeight: "1.45" }],
        xl: ["26px", { lineHeight: "1.25" }],
        "2xl": ["33px", { lineHeight: "1.15" }],
        "3xl": ["41px", { lineHeight: "1.08" }],
        "4xl": ["52px", { lineHeight: "1.04" }],
        "5xl": ["64px", { lineHeight: "1.02" }],
      },
      maxWidth: { column: "1120px" },
    },
  },
  plugins: [],
};
export default config;
