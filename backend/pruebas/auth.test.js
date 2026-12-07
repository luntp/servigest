import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../src/config/config.js';
import { prisma } from '../src/database/prisma.js';
import { rutas_auth } from '../src/routes/routes_auth.js';
import { requiereRoles } from '../src/middlewares/roles.js';

let servidor;
let baseUrl;

const hacerLogin = async (correo, clave) => {
    const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, clave })
    });
    return { res, body: await res.json() };
};

const respuestaFalsa = () => ({
    codigo: 200,
    cuerpo: null,
    status(codigo) {
        this.codigo = codigo;
        return this;
    },
    json(cuerpo) {
        this.cuerpo = cuerpo;
        return this;
    }
});

before(async () => {
    const app = express();
    app.use(express.json());
    app.use('/api', rutas_auth);

    await new Promise((resolve) => {
        servidor = app.listen(0, () => {
            const { port } = servidor.address();
            baseUrl = `http://127.0.0.1:${port}/api`;
            resolve();
        });
    });
});

after(async () => {
    if (servidor) {
        await new Promise((resolve) => servidor.close(resolve));
    }
    await prisma.$disconnect();
});

describe('POST /api/auth/login', () => {
    it('devuelve 200, token y datos del usuario con credenciales correctas', async () => {
        const { res, body } = await hacerLogin('admin@servigest.ec', '1234');

        assert.equal(res.status, 200);
        assert.equal(body.success, true);
        assert.equal(body.status_code, 200);
        assert.equal(typeof body.data.token, 'string');
        assert.equal(body.data.usuario.correo, 'admin@servigest.ec');
        assert.equal(body.data.usuario.rol, 'administrador');
        assert.equal(body.data.usuario.claveHash, undefined);

        const payload = jwt.verify(body.data.token, JWT_SECRET);
        assert.equal(payload.id, body.data.usuario.id);
        assert.equal(payload.correo, body.data.usuario.correo);
        assert.equal(payload.rol, body.data.usuario.rol);
    });

    it('rechaza una clave incorrecta con 401 CREDENCIALES_INVALIDAS', async () => {
        const { res, body } = await hacerLogin('admin@servigest.ec', 'clave-erronea');

        assert.equal(res.status, 401);
        assert.equal(body.error.code, 'CREDENCIALES_INVALIDAS');
    });

    it('rechaza un correo inexistente con 401 CREDENCIALES_INVALIDAS', async () => {
        const { res, body } = await hacerLogin('noexiste@servigest.ec', '1234');

        assert.equal(res.status, 401);
        assert.equal(body.error.code, 'CREDENCIALES_INVALIDAS');
    });

    it('rechaza campos incompletos con 400 CAMPOS_INCOMPLETOS', async () => {
        const { res, body } = await hacerLogin('admin@servigest.ec', '');

        assert.equal(res.status, 400);
        assert.equal(body.error.code, 'CAMPOS_INCOMPLETOS');
    });
});

describe('GET /api/auth/perfil', () => {
    it('rechaza la petición sin token con 401 TOKEN_REQUERIDO', async () => {
        const res = await fetch(`${baseUrl}/auth/perfil`);
        const body = await res.json();

        assert.equal(res.status, 401);
        assert.equal(body.error.code, 'TOKEN_REQUERIDO');
    });

    it('rechaza un token inválido con 401 TOKEN_INVALIDO', async () => {
        const res = await fetch(`${baseUrl}/auth/perfil`, {
            headers: { Authorization: 'Bearer token-invalido' }
        });
        const body = await res.json();

        assert.equal(res.status, 401);
        assert.equal(body.error.code, 'TOKEN_INVALIDO');
    });

    it('devuelve el perfil del usuario con un token válido', async () => {
        const usuario = await prisma.usuario.findUnique({
            where: { correo: 'cliente@servigest.ec' }
        });
        const token = jwt.sign(
            { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        const res = await fetch(`${baseUrl}/auth/perfil`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const body = await res.json();

        assert.equal(res.status, 200);
        assert.equal(body.success, true);
        assert.equal(body.data.correo, 'cliente@servigest.ec');
        assert.equal(body.data.rol, 'cliente');
        assert.equal(body.data.clienteId, usuario.clienteId);
    });
});

describe('Middleware de roles', () => {
    it('permite el paso al rol autorizado', () => {
        const req = { usuario: { rol: 'administrador' } };
        const res = respuestaFalsa();
        let paso = false;

        requiereRoles('administrador', 'coordinador')(req, res, () => {
            paso = true;
        });

        assert.equal(paso, true);
        assert.equal(res.codigo, 200);
    });

    it('rechaza con 403 ROL_NO_AUTORIZADO a un rol no permitido', () => {
        const req = { usuario: { rol: 'cliente' } };
        const res = respuestaFalsa();
        let paso = false;

        requiereRoles('administrador', 'coordinador')(req, res, () => {
            paso = true;
        });

        assert.equal(paso, false);
        assert.equal(res.codigo, 403);
        assert.equal(res.cuerpo.error.code, 'ROL_NO_AUTORIZADO');
    });

    it('rechaza con 401 TOKEN_REQUERIDO si no hay usuario autenticado', () => {
        const res = respuestaFalsa();
        let paso = false;

        requiereRoles('administrador')({}, res, () => {
            paso = true;
        });

        assert.equal(paso, false);
        assert.equal(res.codigo, 401);
        assert.equal(res.cuerpo.error.code, 'TOKEN_REQUERIDO');
    });
});
