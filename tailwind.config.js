// Tailwind is used only on the Home and Contact pages, as a pre-built file:
// assets/css/vendor/tailwind.css. Rebuild it after adding Tailwind classes:
//   npx tailwindcss@3.4.17 -i assets/css/vendor/tailwind.input.css -o assets/css/vendor/tailwind.css --minify
module.exports = {
  content: ["./index.html", "./contact.html", "./assets/js/pages/contact.js"],
  theme: {
    extend: {
      colors: {
        primary: "#5B78F6",
        "primary-dark": "#3A56C9",
      },
    },
  },
};
