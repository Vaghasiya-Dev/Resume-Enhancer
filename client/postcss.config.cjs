// Use the new Tailwind PostCSS package wrapper
module.exports = {
  plugins: {
    // replace `tailwindcss` with the wrapper package
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
}
