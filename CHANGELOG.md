# Changelog

This project follows [Semantic Versioning](https://semver.org).

## 1.0.4

### Fixed

- React 18: the package included the JSX runtime of React 19 and failed on render.
- Server rendering, such as Next.js: importing and rendering no longer need `window`.
- The TypeScript declarations are now part of the package.
- `main` pointed to a file that did not exist. There is a CommonJS build and an `exports` map.
- The context menu had bullets and grey borders in projects without Tailwind CSS, and ignored the dark theme.
- Submenus stay on screen near the bottom edge.
- The component appears even if Tone.js cannot load; only the sound is missing.
- The buttons show a focus outline when used with the keyboard.

### Changed

- Styles are scoped to the component and no longer affect the rest of the page.
- Tailwind CSS is no longer installed as a dependency.
- New path for the styles: `@fullstackcolombia/roseselect/styles.css`. `dist/roseselect.css` still works.
