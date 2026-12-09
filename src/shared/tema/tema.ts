export type Tema = 'claro' | 'oscuro' | 'sistema';

export const TEMAS: readonly Tema[] = ['claro', 'oscuro', 'sistema'];

/** Clave de localStorage. El tema no es un dato sensible, por eso puede vivir ahí. */
export const CLAVE_TEMA = 'nexo-tema';

export function esTema(valor: unknown): valor is Tema {
    return valor === 'claro' || valor === 'oscuro' || valor === 'sistema';
}

/**
 * Script que corre en el <head> ANTES de pintar, para que no destelle el tema equivocado.
 * Es un texto CONSTANTE: no interpola ningún dato del usuario ni de la API. Es la única
 * excepción permitida a la regla de no usar dangerouslySetInnerHTML (ver seguridad-frontend.md).
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CLAVE_TEMA}");var o=t==="oscuro"||(t!=="claro"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",o)}catch(e){}})()`;

/** Aplica el tema en <html>. "sistema" sigue la preferencia del sistema operativo. */
export function aplicarTema(tema: Tema): void {
    const oscuro =
        tema === 'oscuro' ||
        (tema === 'sistema' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', oscuro);
}
