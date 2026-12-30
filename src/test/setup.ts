import '@testing-library/jest-dom/vitest';

// O jsdom não implementa rolagem.
window.scrollTo = () => {};
