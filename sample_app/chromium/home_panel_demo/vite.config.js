import { defineConfig, loadEnv } from "vite";

export default ({ mode }) => {
  process.env = {
    ...process.env,
    ...loadEnv(mode, process.cwd()),
  };

  const env = loadEnv(mode, process.cwd());

  return defineConfig({
    root: "./",
    build: {
      outDir: "dist",
    },
    publicDir: "public",
    define: {
      // By default, Vite doesn't include shims for NodeJS/
      // necessary for segment analytics lib to work
      global: "window",

      // Set the application version/
      // the package version is defined in the package.json
      __APP_VERSION__: JSON.stringify("3.00"),
    },
  });
};
