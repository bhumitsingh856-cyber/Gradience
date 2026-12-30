import next from "eslint-config-next/core-web-vitals";
export default [
  ...next,
  {
    settings: { next: { rootDir: "./" } },
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
      "react-hooks/refs": "off",
      "react/no-unescaped-entities": "off",
    },
  },
];
