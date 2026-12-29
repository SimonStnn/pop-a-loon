const CopyWebpackPlugin = require('copy-webpack-plugin');
const fs = require('fs');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const path = require('path');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');
const { EnvironmentPlugin, SourceMapDevToolPlugin } = require('webpack');
const libraryPatches = require('./tasks/library-patches');

function checkEnvVar(varName, defaultValue) {
  if (process.env[varName] === undefined) {
    if (defaultValue !== undefined) {
      process.env[varName] = defaultValue;
    } else {
      console.error(`${varName} environment variable not set`);
      process.exit(1);
    }
  }
}

checkEnvVar('BROWSER');
checkEnvVar('npm_package_version');
checkEnvVar('npm_lifecycle_script');
checkEnvVar('REMOTE', 'remote');

const mode = process.env.npm_lifecycle_script.includes('development')
  ? 'development'
  : 'production';
const browser = process.env.BROWSER;

console.log(`Building for ${browser} in ${mode} mode`);
console.log(`Version: ${process.env.npm_package_version}`);
console.log(`Remote: ${process.env.REMOTE}`);

const contentScripts = {
  'spawn-balloon': './src/content/spawn-balloon.ts',
};

const contentScriptFiles = Object.keys(contentScripts).map(
  (name) => `${name}.js`
);
const sourceMapPlugins =
  mode === 'development'
    ? [
        // Separate files: a debugger reads inline maps every time the popup
        // opens, which makes it slow to appear.
        new SourceMapDevToolPlugin({
          filename: '[file].map',
          exclude: contentScriptFiles,
        }),
        // Content scripts run in web pages, which cannot load the extension's
        // map files, so theirs must be inline.
        new SourceMapDevToolPlugin({ include: contentScriptFiles }),
      ]
    : [];

module.exports = {
  mode,
  entry: {
    background: './src/background/background.ts',
    popup: './src/popup/index.tsx',
    welcome: './src/welcome/index.tsx',
    ...contentScripts,
  },
  output: {
    filename: '[name].js',
    chunkFilename: '[name].js',
    path: path.resolve(__dirname, 'dist'),
    // All files are next to the HTML pages. Without this, webpack adds code
    // to find the path, which Firefox's validator flags as eval.
    publicPath: '',
  },
  optimization: {
    splitChunks: {
      // The popup and the welcome page share React and the UI code. The
      // background and content scripts must stay single files.
      chunks: (chunk) => ['popup', 'welcome'].includes(chunk.name),
    },
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
    plugins: [new TsconfigPathsPlugin()],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        loader: 'ts-loader',
        options: {
          // Keep ES modules so webpack can drop unused library code. Jest still
          // uses the CommonJS setting from tsconfig.json.
          compilerOptions: { module: 'esnext', moduleResolution: 'bundler' },
        },
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader', 'postcss-loader'],
      },
      ...(mode === 'production' ? [libraryPatches.rule] : []),
    ],
  },
  plugins: [
    ...sourceMapPlugins,
    ...(mode === 'production' ? [new libraryPatches.CheckPlugin()] : []),
    new EnvironmentPlugin(['REMOTE', 'npm_package_version']),
    new HtmlWebpackPlugin({
      template: './src/popup/index.html', // Specify the path to your HTML template
      filename: './popup.html', // Specify the output filename
      chunks: ['popup'], // Other entries run outside the popup
    }),
    new HtmlWebpackPlugin({
      template: './src/welcome/index.html',
      filename: './welcome.html',
      chunks: ['welcome'],
    }),
    new CopyWebpackPlugin({
      patterns: [
        // Copy resource files to dist
        { from: 'resources/', to: 'resources/' },
        // Copy manifest.json to dist
        {
          from: `manifest.json`,
          to: 'manifest.json',
          transform: (content) => {
            const manifest = JSON.parse(content.toString());
            manifest.version = process.env.npm_package_version;

            const manifest_overrides = fs.readFileSync(
              `manifest.${browser}.json`
            );

            return JSON.stringify({
              ...manifest,
              ...JSON.parse(manifest_overrides),
            });
          },
        },
      ],
    }),
  ],
  devtool: false, // Source maps are configured above
};
