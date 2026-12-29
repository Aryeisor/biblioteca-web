-- Personas y actividad FICTICIAS para las capturas del README. Lo aplica generar.mjs sobre una copia
-- temporal que solo trae el catálogo (libros, autores, géneros). Las claves son públicas a propósito:
-- la base se borra al terminar. Las fechas son relativas a hoy.
\set ON_ERROR_STOP on
BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO usuarios (nombre, email, password, rol)
SELECT nombre, email, crypt('capturas-nexo-clave', gen_salt('bf', 10)), rol
FROM (VALUES
    ('Marta Salcedo', 'marta.salcedo@nexo.test', 'admin'),
    ('Julián Ortega', 'julian.ortega@nexo.test', 'bibliotecario'),
    ('Laura Benítez', 'laura.benitez@nexo.test', 'lector'),
    ('Ana Torres', 'ana.torres@nexo.test', 'lector'),
    ('Tomás Rey', 'tomas.rey@nexo.test', 'lector'),
    ('Carla Mendoza', 'carla.mendoza@nexo.test', 'lector'),
    ('Diego Pardo', 'diego.pardo@nexo.test', 'lector')
) AS p (nombre, email, rol);

-- Un nombre o un título mal escrito detiene todo: sin esto, la fila faltaría sin avisar.
CREATE FUNCTION pg_temp.persona(n text) RETURNS int LANGUAGE plpgsql AS $$
DECLARE r int;
BEGIN
    SELECT id INTO STRICT r FROM usuarios WHERE nombre = n;
    RETURN r;
EXCEPTION WHEN no_data_found OR too_many_rows THEN RAISE EXCEPTION 'Persona: %', n;
END $$;
CREATE FUNCTION pg_temp.libro(t text) RETURNS int LANGUAGE plpgsql AS $$
DECLARE r int;
BEGIN
    SELECT id INTO STRICT r FROM libros WHERE titulo = t;
    RETURN r;
EXCEPTION WHEN no_data_found OR too_many_rows THEN
    RAISE EXCEPTION 'El catálogo no tiene (o repite) el libro: %', t;
END $$;

-- dias: hace cuánto se prestó (el plazo es de 14). devuelto: a los cuántos días volvió; NULL = activo.
INSERT INTO prestamos (usuario_id, libro_id, fecha_prestamo, fecha_vencimiento, fecha_devolucion)
SELECT pg_temp.persona(p), pg_temp.libro(l), t, t + interval '14 days', t + make_interval(days => devuelto)
FROM (VALUES
    ('Laura Benítez', 'Rayuela', 17, NULL),
    ('Laura Benítez', 'El hobbit', 4, NULL),
    ('Laura Benítez', 'Cien años de soledad', 26, 8),
    ('Laura Benítez', 'Pedro Páramo', 24, 6),
    ('Ana Torres', 'Cien años de soledad', 21, 9),
    ('Tomás Rey', 'Cien años de soledad', 15, 7),
    ('Carla Mendoza', 'Cien años de soledad', 12, 5),
    ('Diego Pardo', 'Cien años de soledad', 9, 6),
    ('Ana Torres', 'Harry Potter y la piedra filosofal', 20, 5),
    ('Tomás Rey', 'Harry Potter y la piedra filosofal', 13, 6),
    ('Carla Mendoza', 'Harry Potter y la piedra filosofal', 5, NULL),
    ('Diego Pardo', '1984', 19, 7),
    ('Ana Torres', '1984', 6, NULL)
) AS v (p, l, dias, devuelto), LATERAL (SELECT now() - make_interval(days => dias)) AS f (t);

INSERT INTO resenas (usuario_id, libro_id, puntuacion, texto, creado_en, actualizado_en)
SELECT pg_temp.persona(p), pg_temp.libro(l), nota, texto, t, t
FROM (VALUES
    ('Ana Torres', 'Cien años de soledad', 5, 'Una segunda lectura lo mejora todavía más. Macondo se queda contigo.', 11),
    ('Tomás Rey', 'Cien años de soledad', 4, 'Ayuda mucho dibujar el árbol genealógico mientras se lee.', 7),
    ('Carla Mendoza', 'Cien años de soledad', 5, 'Cada capítulo trae una imagen imposible de olvidar.', 6),
    ('Diego Pardo', 'Cien años de soledad', 4, NULL, 2),
    ('Ana Torres', 'Harry Potter y la piedra filosofal', 5, 'Perfecto para volver a la lectura.', 14),
    ('Diego Pardo', '1984', 5, 'Incómodo y necesario.', 11)
) AS v (p, l, nota, texto, dias), LATERAL (SELECT now() - make_interval(days => dias)) AS f (t);

INSERT INTO favoritos (usuario_id, libro_id, creado_en)
SELECT pg_temp.persona('Laura Benítez'), pg_temp.libro(l), now() - make_interval(days => dias)
FROM (VALUES ('Cien años de soledad', 5), ('El Aleph', 4), ('La vorágine', 3), ('1984', 2),
    ('Harry Potter y la piedra filosofal', 1), ('Cuentos de la selva', 6)) AS v (l, dias);

INSERT INTO audit_log (creado_en, accion, actor_id, objetivo_id, detalle)
SELECT now() - make_interval(hours => horas), accion, pg_temp.persona(actor), pg_temp.persona(objetivo), detalle::jsonb
FROM (VALUES
    (75, 'registro', 'Diego Pardo', 'Diego Pardo', '{}'),
    (52, 'password_cambiada', 'Ana Torres', 'Ana Torres', '{"sesiones_cerradas": 2}'),
    (30, 'rol_cambiado', 'Marta Salcedo', 'Julián Ortega', '{"de": "lector", "a": "bibliotecario"}'),
    (27, 'resena_eliminada', 'Marta Salcedo', 'Tomás Rey', '{"libroId": 4}'),
    (5, 'logout_todo', 'Carla Mendoza', 'Carla Mendoza', '{}')
) AS v (horas, accion, actor, objetivo, detalle)
ORDER BY horas DESC;
-- Sin actor: nadie llegó a iniciar sesión.
INSERT INTO audit_log (creado_en, accion, objetivo_id, detalle)
VALUES (now() - interval '3 hours', 'login_fallido', pg_temp.persona('Tomás Rey'), '{"motivo": "password_incorrecta"}');

COMMIT;
