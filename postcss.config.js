module.exports = ({ mode }) => ({
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    // The stylesheet ships inside popup.js, so minify it for releases.
    ...(mode === 'production' ? { cssnano: {} } : {}),
  },
});
