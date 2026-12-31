/**
 * Entry of the library build: the public API plus the stylesheet, which Vite writes to
 * `dist/roseselect.css`. It is separate from index.ts so the published types do not import a CSS file.
 */
import "./styles.css";

export * from "./index";
