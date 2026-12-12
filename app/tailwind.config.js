/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/www/**/*.{html,js}",
    "./github-pages/**/*.{html,js}",
  ],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        ink: "#22282b",
        porcelain: "#f8f7f3",
        clay: "#c87360",
        sage: "#718d7f",
        mist: "#e9ece8",
      },
      boxShadow: {
        product: "0 24px 70px -32px rgba(39, 50, 47, 0.26)",
        float: "0 28px 70px -28px rgba(30, 38, 36, 0.36)",
      },
    },
  },
  plugins: [],
};
