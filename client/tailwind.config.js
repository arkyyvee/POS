/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#2f211b",
        brand: "#7c3f2d",
        crema: "#f4d7b2",
        latte: "#fff7ed",
        sage: "#5f7d5f",
        coral: "#d86f45"
      },
      boxShadow: {
        soft: "0 16px 40px rgba(15, 23, 42, 0.08)"
      }
    }
  },
  plugins: []
};
