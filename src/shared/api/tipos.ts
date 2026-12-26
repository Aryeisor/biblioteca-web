import type { components, paths } from './esquema';

// Alias legibles sobre los tipos generados desde openapi.yaml (esquema.ts, no se edita a mano).
// Las respuestas llegan en snake_case y los filtros/bodies van en camelCase: es el contrato.
type Esquemas = components['schemas'];

export type Rol = Esquemas['Rol'];
export type Autor = Esquemas['Autor'];
export type Libro = Esquemas['Libro'];
export type LibroDetalle = Esquemas['LibroDetalle'];
export type LibroPopular = Esquemas['LibroPopular'];
export type ResumenResenas = Esquemas['ResumenResenas'];
export type Genero = Esquemas['Genero'];
export type GeneroConLibros = Esquemas['GeneroConLibros'];
export type AutorConLibros = Esquemas['AutorConLibros'];
export type Resena = Esquemas['Resena'];
export type ResenaPublica = Esquemas['ResenaPublica'];
export type ResenaEntrada = Esquemas['ResenaEntrada'];
export type PaginaResenas = Esquemas['PaginaResenas'];
export type Usuario = Esquemas['Usuario'];
export type Prestamo = Esquemas['Prestamo'];
export type AccionAuditoria = Esquemas['AccionAuditoria'];
export type EntradaAuditoria = Esquemas['EntradaAuditoria'];
export type Configuracion = Esquemas['Configuracion'];
export type Token = Esquemas['Token'];
export type LoginEntrada = Esquemas['LoginEntrada'];
export type RegistroEntrada = Esquemas['RegistroEntrada'];
export type UsuarioEntrada = Esquemas['UsuarioEntrada'];
export type LibroEntrada = Esquemas['LibroEntrada'];
export type CambiarPasswordEntrada = Esquemas['CambiarPasswordEntrada'];

export type PaginacionPagina = Esquemas['PaginacionPagina'];
export type PaginacionCursor = Esquemas['PaginacionCursor'];
export type PaginaAutores = Esquemas['PaginaAutores'];
export type PaginaLibros = Esquemas['PaginaLibros'];
export type PaginaUsuarios = Esquemas['PaginaUsuarios'];
export type PaginaPrestamos = Esquemas['PaginaPrestamos'];
export type PaginaAuditoria = Esquemas['PaginaAuditoria'];
export type IdsFavoritos =
    paths['/favoritos/ids']['get']['responses'][200]['content']['application/json'];

// Los filtros salen de los parámetros de la operación: si la API agrega uno, aparece aquí solo.
export type FiltroLibros = NonNullable<paths['/libros']['get']['parameters']['query']>;
export type PrestamoEntrada = Esquemas['PrestamoEntrada'];
export type FiltroPrestamos = NonNullable<paths['/prestamos']['get']['parameters']['query']>;
export type FiltroUsuarios = NonNullable<paths['/usuarios']['get']['parameters']['query']>;
export type FiltroAuditoria = NonNullable<paths['/auditoria']['get']['parameters']['query']>;
export type FiltroAutores = NonNullable<paths['/autores']['get']['parameters']['query']>;
