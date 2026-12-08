/** Reloads the page. Kept as its own module so tests can mock it: jsdom won't let `location.reload` be spied on. */
export const reloadPage = () => window.location.reload();
