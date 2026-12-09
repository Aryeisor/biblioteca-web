import { SCRIPT_TEMA } from './tema';

/** Se coloca dentro de <head>. Ver la explicación de SCRIPT_TEMA en tema.ts. */
export function ScriptTema() {
    return <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />;
}
