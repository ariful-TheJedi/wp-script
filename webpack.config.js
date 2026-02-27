const fs = require("fs");
const path = require("path");
const webpack = require("webpack");

const baseConfig = require("@wordpress/scripts/config/webpack.config");

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  const fileContents = fs.readFileSync(filePath, "utf8");
  const values = {};

  fileContents.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      return;
    }

    const splitIndex = trimmed.indexOf("=");
    if (splitIndex === -1) {
      return;
    }

    const key = trimmed.slice(0, splitIndex).trim();
    let value = trimmed.slice(splitIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    values[key] = value;
  });

  return values;
}

const envFileValues = readEnvFile(path.resolve(process.cwd(), ".env"));
const apiUrl =
  process.env.WP_REACT_API_URL ||
  envFileValues.WP_REACT_API_URL ||
  "http://localhost/wp-json/wp/v2";

function withEnv(config) {
  return {
    ...config,
    plugins: [
      ...(config.plugins || []),
      new webpack.DefinePlugin({
        "process.env.WP_REACT_API_URL": JSON.stringify(apiUrl),
      }),
    ],
  };
}

module.exports = Array.isArray(baseConfig) ? baseConfig.map(withEnv) : withEnv(baseConfig);
