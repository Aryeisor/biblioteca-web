// Capturas del README (docs/capturas). Uso: npm run capturas
// Requisitos: biblioteca-API encendida con Docker (docker compose up) y `npm run dev` APAGADO.
//
// Usa el catálogo real (con sus portadas) y personas ficticias: copia los libros a una base temporal y
// la sirve con una segunda API en el puerto 3002. Los usuarios, préstamos, reseñas y la auditoría de tu
// base NO se copian. Al terminar borra solo lo que creó; tu base no se modifica.
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { connect } from 'node:net';
import { setTimeout as esperar } from 'node:timers/promises';

const CONTENEDOR_DB = 'biblioteca-api-db-1';
const CONTENEDOR_API = 'biblioteca-api-api-1';
const BASE_TEMPORAL = 'nexo_capturas';
const API_TEMPORAL = 'nexo-capturas-api';
const URL_API = 'http://localhost:3002';
const TABLAS_PRIVADAS = [
    'usuarios',
    'refresh_tokens',
    'audit_log',
    'prestamos',
    'resenas',
    'favoritos',
];

const docker = (args, opciones = {}) =>
    execFileSync('docker', args, {
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'inherit'],
        maxBuffer: 64 * 1024 * 1024,
        ...opciones,
    });

const psql = (base, usuario, input) =>
    docker(
        [
            'exec',
            '-i',
            CONTENEDOR_DB,
            'psql',
            '-q',
            '-v',
            'ON_ERROR_STOP=1',
            '-U',
            usuario,
            '-d',
            base,
        ],
        { input },
    );

const puertoOcupado = (port) =>
    new Promise((resolver) => {
        const socket = connect({ port, host: 'localhost' });
        socket.once('connect', () => {
            socket.destroy();
            resolver(true);
        });
        socket.once('error', () => resolver(false));
    });

function correr(comando) {
    // El shell hace falta en Windows, donde npx es un .cmd. Los comandos son constantes.
    const { status } = spawnSync(comando, {
        shell: true,
        stdio: 'inherit',
        env: { ...process.env, NEXT_PUBLIC_API_URL: URL_API, NEXT_PUBLIC_ARCHIVOS_URL: '' },
    });
    if (status !== 0) throw new Error(`Falló: ${comando}`);
}

async function main() {
    for (const puerto of [3001, 3002]) {
        if (await puertoOcupado(puerto)) {
            throw new Error(`El puerto ${puerto} está ocupado. ¿Quedó abierto \`npm run dev\`?`);
        }
    }

    const [api] = JSON.parse(docker(['inspect', CONTENEDOR_API]));
    if (!api.State.Running) throw new Error('Enciende biblioteca-API: docker compose up -d');
    const entorno = Object.fromEntries(
        api.Config.Env.map((v) => [v.slice(0, v.indexOf('=')), v.slice(v.indexOf('=') + 1)]),
    );
    const archivos = api.Mounts.find((m) => m.Destination === entorno.ARCHIVOS_DIR);
    if (!archivos) throw new Error('No se encontró el volumen de las portadas');
    const [red] = Object.keys(api.NetworkSettings.Networks);

    const limpiar = () => {
        docker(['rm', '-f', API_TEMPORAL], { stdio: 'ignore' });
        psql('postgres', entorno.DB_USER, `DROP DATABASE IF EXISTS ${BASE_TEMPORAL} WITH (FORCE);`);
    };

    limpiar(); // por si una ejecución anterior se cortó
    try {
        console.log('Copiando el catálogo a una base temporal...');
        psql('postgres', entorno.DB_USER, `CREATE DATABASE ${BASE_TEMPORAL};`);
        const copia = docker([
            'exec',
            CONTENEDOR_DB,
            'pg_dump',
            '-U',
            entorno.DB_USER,
            '-d',
            entorno.DB_NAME,
            ...TABLAS_PRIVADAS.map((tabla) => `--exclude-table-data=public.${tabla}`),
        ]);
        psql(BASE_TEMPORAL, entorno.DB_USER, copia);
        psql(
            BASE_TEMPORAL,
            entorno.DB_USER,
            readFileSync(new URL('./datos.sql', import.meta.url), 'utf8'),
        );

        const variables = {
            ...entorno,
            PORT: '3002',
            DB_NAME: BASE_TEMPORAL,
            JWT_SECRET: randomBytes(32).toString('hex'),
            CORS_ORIGINS: 'http://localhost:3001',
            ARCHIVOS_URL: '',
            REDIS_URL: '', // sin Redis: no comparte caché ni contadores con la API de desarrollo
        };
        // `-e NOMBRE` sin valor lo toma del entorno: la contraseña no queda en la línea de comandos.
        docker(
            [
                'run',
                '-d',
                '--name',
                API_TEMPORAL,
                '--network',
                red,
                '-p',
                '127.0.0.1:3002:3002',
                '-v',
                `${archivos.Name}:/portadas-origen:ro`,
                // La API exige poder escribir: usa una copia en memoria, nunca el volumen real.
                '--tmpfs',
                `${entorno.ARCHIVOS_DIR}:mode=1777`,
                ...Object.keys(variables)
                    .filter((nombre) => nombre !== 'PATH')
                    .flatMap((nombre) => ['-e', nombre]),
                api.Config.Image,
                'sh',
                '-c',
                'cp -r /portadas-origen/. "$ARCHIVOS_DIR" && exec node dist/server.js',
            ],
            { env: { ...process.env, ...variables, PATH: process.env.PATH } },
        );
        for (let intento = 0; ; intento++) {
            const lista = await fetch(`${URL_API}/health/ready`).then(
                (r) => r.ok,
                () => false,
            );
            if (lista) break;
            if (
                intento === 30 ||
                docker(['inspect', '-f', '{{.State.Running}}', API_TEMPORAL]).trim() !== 'true'
            )
                throw new Error(`La API temporal no arrancó:\n${docker(['logs', API_TEMPORAL])}`);
            await esperar(1000);
        }

        correr('npx next build');
        correr('npx playwright test --config playwright.capturas.config.ts');
    } finally {
        limpiar();
    }
    console.log(
        'Listo. El build quedó apuntando a la API temporal: corre `npm run build` antes de `npm start`.',
    );
}

try {
    await main();
} catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
}
