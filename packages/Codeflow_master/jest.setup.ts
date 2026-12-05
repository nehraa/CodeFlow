import '@testing-library/jest-dom';
import { expect, afterEach } from '@jest/globals';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// `toBeInTheDocument` is provided by @testing-library/jest-dom, which is
// imported above and registers itself against Jest's expect. It is not
// re-declared here: overriding it would shadow the real matcher with a
// function that calls the same matcher by name, which recurses.
