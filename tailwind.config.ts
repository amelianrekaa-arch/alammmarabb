import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#26324B",
        cream: "#FFF9EE",
        mango: "#FFCB66",
        mint: "#BFE8D1",
        coral: "#FF927E",
        sky: "#B9DDF5",
        lilac: "#DCCBFA"
      },
      boxShadow: {
        soft: "0 12px 35px rgba(38,50,75,.09)"
      }
    }
  },
  plugins: []
};
export default config;
