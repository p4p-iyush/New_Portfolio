# Piyush Jain — Portfolio

A static site of plain HTML, CSS and JavaScript, with no build step. Open `index.html` through any static server (for example `python -m http.server`). Pages that load JSON need to be served over http, not opened from the file system.

## Structure

```
├── index.html            Home (bento grid)
├── about.html            About: rendered from assets/data/about.json
├── work.html             Works: rendered from assets/data/projects.json
├── certificates.html     Certificates: rendered from assets/data/certificates.json
├── contact.html          Contact form
├── credentials.html      Credentials
├── chatbot.html          Chatbot
├── tailwind.config.js    Only for rebuilding assets/css/vendor/tailwind.css
└── assets/
    ├── css/
    │   ├── tokens.css        Colours, surfaces, motion curves (CSS variables)
    │   ├── base.css          Reset and body defaults
    │   ├── nav.css           Navbar
    │   ├── bento.css         Home card grid (also used by About, Contact, Chatbot)
    │   ├── sections.css      Section titles and summary blocks (About, Works, Certificates)
    │   ├── projects.css      Card grid and modal base (Works, Certificates)
    │   ├── animations.css    Motion layer, loaded last on every page
    │   ├── pages/            One stylesheet per page
    │   └── vendor/           Pre-built Tailwind (Home and Contact only)
    ├── js/
    │   ├── nav.js            Renders the navbar on every page and runs the mobile menu
    │   ├── motion.js         Reveal, 3D tilt, magnetic buttons, count-up numbers
    │   └── pages/            One script per page
    ├── data/                 about.json, projects.json, certificates.json
    └── images/
        ├── profile/          photo.jpeg, favicon.png
        ├── icons/            arrow.svg, star.svg, cv.svg, section-mark.png
        ├── home/             Home card images
        └── certificates/     Certificate images (.webp) and placeholder.svg
```

## Common tasks

- **Add a page to the menu**: edit the `LINKS` list in `assets/js/nav.js`.
- **Add a project or certificate**: edit the JSON in `assets/data/`. Put certificate images in `assets/images/certificates/` as lowercase-with-hyphens `.webp` files.
- **Change a colour**: edit `assets/css/tokens.css`.
- **Motion**: every effect is in `assets/css/animations.css` and `assets/js/motion.js`. Motion is turned off automatically for visitors whose system is set to reduce motion.
- **Tailwind**: the Home and Contact pages use a pre-built file. After adding Tailwind classes to those pages, rebuild it:

  ```
  npx tailwindcss@3.4.17 -i assets/css/vendor/tailwind.input.css -o assets/css/vendor/tailwind.css --minify
  ```
