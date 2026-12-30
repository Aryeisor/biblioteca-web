import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** env.ts valida al importarse: cada caso necesita importarlo de nuevo. */
async function sitioUrl(api: string, sitio: string) {
    vi.stubEnv('NEXT_PUBLIC_API_URL', api);
    vi.stubEnv('NEXT_PUBLIC_SITIO_URL', sitio);
    return (await import('./env')).env.NEXT_PUBLIC_SITIO_URL;
}

describe('NEXT_PUBLIC_SITIO_URL', () => {
    beforeEach(() => vi.resetModules());
    afterEach(() => vi.unstubAllEnvs());

    it('en local se puede omitir', async () => {
        expect(await sitioUrl('http://localhost:3000', '')).toBe('http://localhost:3001');
    });

    it('con la API publicada es obligatoria: los enlaces compartidos dirían localhost', async () => {
        await expect(sitioUrl('https://api.test', '')).rejects.toThrow(/NEXT_PUBLIC_SITIO_URL/);
    });

    it('con la API publicada usa la que se le da', async () => {
        expect(await sitioUrl('https://api.test', 'https://web.test')).toBe('https://web.test');
    });

    it('rechaza lo que no es una dirección web', async () => {
        await expect(sitioUrl('http://localhost:3000', 'web.test')).rejects.toThrow(
            /NEXT_PUBLIC_SITIO_URL/,
        );
    });
});
