import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0B0F19",
        card: "#131A2A",
        "card-hover": "#1a2235",
        "sol-purple": "#9945FF",
        "sol-green": "#14F195",
        "sol-blue": "#00D1FF",
        border: "#2a3550",
        muted: "#4a5568",
        "text-primary": "#e2e8f0",
        "text-secondary": "#94a3b8",
      },
      backgroundImage: {
        "gradient-solana": "linear-gradient(135deg, #9945FF 0%, #14F195 100%)",
        "gradient-card": "linear-gradient(135deg, #131A2A 0%, #1a2235 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
