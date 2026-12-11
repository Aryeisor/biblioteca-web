import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

// Tests unitarios y de componentes (Vitest + Testing Library). Los flujos completos, con la API
// real, van en Playwright: Vitest no renderiza Server Components async.
export default defineConfig({
    plugins: [tsconfigPaths(), react()],
    test: {
        // Node por defecto (rápido). Los tests de componentes piden jsdom con un comentario
        // al inicio del archivo: crear un DOM falso cuesta ~8 s por archivo.
        environment: 'node',
        include: ['src/**/*.test.{ts,tsx}'],
        setupFiles: ['./tests/setup.ts'],
        globalSetup: ['./tests/zona-horaria.ts'],
        // env.ts valida esta variable al importarse. Los tests nunca llegan a la API real:
        // las peticiones se simulan con vi.stubGlobal('fetch', ...).
        env: { NEXT_PUBLIC_API_URL: 'http://localhost:3000' },
        // Cada test empieza con los mocks limpios: un test no puede depender de otro.
        restoreMocks: true,
    },
});
