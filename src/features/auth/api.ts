import { pedir } from '@/shared/api/cliente';
import type { RegistroEntrada, Usuario } from '@/shared/api/tipos';

/** Crea la cuenta (siempre como lector). No inicia sesión: después se va a "Iniciar sesión". */
export function registrar(datos: RegistroEntrada): Promise<Usuario> {
    return pedir<Usuario>(
        '/auth/registrar',
        { method: 'POST', body: JSON.stringify(datos) },
        false,
    );
}
