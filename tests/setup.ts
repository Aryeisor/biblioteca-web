// Agrega a expect los comparadores del DOM: toBeInTheDocument, toHaveAccessibleName, etc.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Desmonta lo que renderizó cada test para que el siguiente empiece con el DOM vacío.
afterEach(() => {
    cleanup();
});
