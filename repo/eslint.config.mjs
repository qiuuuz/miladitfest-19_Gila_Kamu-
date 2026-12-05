import nextConfig from "eslint-config-next";

const eslintConfig = [
  ...nextConfig,
  {
    rules: {
      "react/no-unescaped-entities": "off",
      "react-hooks/immutability": "off",
      "react-hooks/set-state-in-effect": "off",
      "@next/next/no-img-element": "off",
    },
  },
  {
    files: ["src/components/reactbits/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/refs": "off",
    },
  },
];

export default eslintConfig;
