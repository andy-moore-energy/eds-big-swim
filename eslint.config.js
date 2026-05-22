export default [
  {
    files: ["js/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        requestAnimationFrame: "readonly",
        cancelAnimationFrame: "readonly",
        localStorage: "readonly",
        Image: "readonly",
        AudioContext: "readonly",
        console: "readonly",
        HTMLCanvasElement: "readonly",
        HTMLVideoElement: "readonly",
        MediaStream: "readonly",
        setTimeout: "readonly",
        URL: "readonly",
        performance: "readonly",
      }
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "no-undef": "error",
      "no-constant-condition": "error",
      "no-dupe-keys": "error",
      "no-duplicate-case": "error",
      "no-unreachable": "error",
      "eqeqeq": "warn",
      "no-var": "warn"
    }
  }
];
