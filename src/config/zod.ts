import { z } from 'zod';

/**
 * Zod sin "JIT" (sin `new Function`). Debe ejecutarse ANTES de validar cualquier cosa.
 *
 * Por qué: para validar objetos más rápido, Zod 4 primero PRUEBA si puede generar código con
 * `new Function("")`. Nuestra CSP de producción no permite eval (bien: es lo que usaría un
 * atacante), así que la prueba falla. Zod lo atrapa y sigue sin JIT, pero el navegador ya reportó
 * una violación de CSP. Resultado: un falso positivo en cada carga, que esconde violaciones reales
 * en los reportes. Con `jitless`, Zod ni siquiera intenta: cero violaciones.
 *
 * Costo: validar objetos es algo más lento. Nuestros objetos son formularios pequeños: no se nota.
 * Lo detectó el E2E de seguridad en el CI (build de producción, sin 'unsafe-eval').
 */
z.config({ jitless: true });
