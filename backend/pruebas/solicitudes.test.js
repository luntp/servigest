import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../src/config/config.js';
import { prisma } from '../src/database/prisma.js';
import { rutas_solicitudes } from '../src/routes/routes_solicitudes.js';

let servidor;
let baseUrl;
let tokenCliente;
let tokenCoordinador;
let tokenTecnico;
let categoriaRed;
let tecnicoRedes;
let tecnicoHardware;
let solicitudOtraEmpresa;
let solicitudCreadaId;

const firmarToken = (usuario) => {
    return jwt.sign(
        { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
        JWT_SECRET,
        { expiresIn: '1h' }
    );
};

describe('Endpoints de solicitudes, asignaciones e historial (/api/solicitudes)', () => {
    before(async () => {
        const app = express();
        app.use(express.json());
        app.use('/api', rutas_solicitudes);

        await new Promise((resolve) => {
            servidor = app.listen(0, () => {
                const { port } = servidor.address();
                baseUrl = `http://127.0.0.1:${port}/api`;
                resolve();
            });
        });

        const [clienteUser, coordUser, tecUser] = await Promise.all([
            prisma.usuario.findUnique({ where: { correo: 'cliente@servigest.ec' } }),
            prisma.usuario.findUnique({ where: { correo: 'coordinador@servigest.ec' } }),
            prisma.usuario.findUnique({ where: { correo: 'tecnico@servigest.ec' } })
        ]);

        tokenCliente = firmarToken(clienteUser);
        tokenCoordinador = firmarToken(coordUser);
        tokenTecnico = firmarToken(tecUser);

        categoriaRed = await prisma.categoriaServicio.findFirst({
            where: { nombre: 'Mantenimiento de red' }
        });
        tecnicoRedes = await prisma.tecnico.findUnique({
            where: { correo: 'anibal@servigest.ec' }
        });
        tecnicoHardware = await prisma.tecnico.findUnique({
            where: { correo: 'john@servigest.ec' }
        });
        solicitudOtraEmpresa = await prisma.solicitud.findUnique({
            where: { codigo: 'SOL-2026-0003' }
        });
    });

    after(async () => {
        if (solicitudCreadaId) {
            await prisma.notificacion.deleteMany({ where: { solicitudId: solicitudCreadaId } });
            await prisma.historialSolicitud.deleteMany({ where: { solicitudId: solicitudCreadaId } });
            await prisma.asignacion.deleteMany({ where: { solicitudId: solicitudCreadaId } });
            await prisma.solicitud.delete({ where: { id: solicitudCreadaId } });
        }

        if (servidor) {
            await new Promise((resolve) => servidor.close(resolve));
        }
        await prisma.$disconnect();
    });

    it('rechaza peticiones sin token de autenticación con código 401', async () => {
        const res = await fetch(`${baseUrl}/solicitudes`);
        const body = await res.json();

        assert.equal(res.status, 401);
        assert.equal(body.error.code, 'TOKEN_REQUERIDO');
    });

    it('POST /api/solicitudes registra una nueva solicitud con estado registrada e historial inicial', async () => {
        const res = await fetch(`${baseUrl}/solicitudes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${tokenCliente}`
            },
            body: JSON.stringify({
                categoriaId: categoriaRed.id,
                prioridad: 'alta',
                equipo: 'Router MikroTik RB4011',
                descripcion: 'Pérdida intermitente de paquetes en sucursal norte'
            })
        });
        const body = await res.json();

        assert.equal(res.status, 201);
        assert.equal(body.success, true);
        assert.equal(body.data.estado, 'registrada');
        assert.match(body.data.codigo, /^SOL-\d{4}-\d{4}$/);

        solicitudCreadaId = body.data.id;
    });

    it('GET /api/solicitudes lista las solicitudes filtradas y paginadas según el rol', async () => {
        const res = await fetch(`${baseUrl}/solicitudes?page=1&limit=5&estado=registrada`, {
            headers: { Authorization: `Bearer ${tokenCliente}` }
        });
        const body = await res.json();

        assert.equal(res.status, 200);
        assert.equal(body.success, true);
        assert.ok(Array.isArray(body.data));
        assert.ok(body.meta.total >= 1);
        assert.ok(body.data.some((item) => item.id === solicitudCreadaId));
    });

    it('GET /api/solicitudes/:id impide que un cliente vea solicitudes de otro cliente', async () => {
        const res = await fetch(`${baseUrl}/solicitudes/${solicitudOtraEmpresa.id}`, {
            headers: { Authorization: `Bearer ${tokenCliente}` }
        });
        const body = await res.json();

        assert.equal(res.status, 403);
        assert.equal(body.error.code, 'ACCESO_DENEGADO');
    });

    it('POST /api/solicitudes/:id/asignaciones valida especialidad y asigna al técnico correcto', async () => {
        const resInvalida = await fetch(`${baseUrl}/solicitudes/${solicitudCreadaId}/asignaciones`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${tokenCoordinador}`
            },
            body: JSON.stringify({
                tecnicoId: tecnicoHardware.id,
                motivo: 'Intento con especialidad distinta'
            })
        });
        const bodyInvalida = await resInvalida.json();

        assert.equal(resInvalida.status, 400);
        assert.equal(bodyInvalida.error.code, 'ESPECIALIDAD_INCOMPATIBLE');

        const resValida = await fetch(`${baseUrl}/solicitudes/${solicitudCreadaId}/asignaciones`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${tokenCoordinador}`
            },
            body: JSON.stringify({
                tecnicoId: tecnicoRedes.id,
                motivo: 'Asignación por especialidad de redes'
            })
        });
        const bodyValida = await resValida.json();

        assert.equal(resValida.status, 201);
        assert.equal(bodyValida.success, true);
        assert.equal(bodyValida.data.estado, 'asignada');
        assert.equal(bodyValida.data.tecnicoId, tecnicoRedes.id);
    });

    it('PATCH /api/solicitudes/:id/estado ejecuta el ciclo completo hasta cerrada', async () => {
        const resSalto = await fetch(`${baseUrl}/solicitudes/${solicitudCreadaId}/estado`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${tokenCoordinador}`
            },
            body: JSON.stringify({ estado: 'cerrada' })
        });
        assert.equal(resSalto.status, 409);

        const resProceso = await fetch(`${baseUrl}/solicitudes/${solicitudCreadaId}/estado`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${tokenTecnico}`
            },
            body: JSON.stringify({
                estado: 'en_proceso',
                comentario: 'Iniciando diagnóstico del router'
            })
        });
        assert.equal(resProceso.status, 200);

        const resSinResolucion = await fetch(`${baseUrl}/solicitudes/${solicitudCreadaId}/estado`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${tokenTecnico}`
            },
            body: JSON.stringify({ estado: 'resuelta' })
        });
        assert.equal(resSinResolucion.status, 400);

        const resResuelta = await fetch(`${baseUrl}/solicitudes/${solicitudCreadaId}/estado`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${tokenTecnico}`
            },
            body: JSON.stringify({
                estado: 'resuelta',
                comentario: 'Firmware actualizado y enlaces estabilizados',
                resolucion: 'Se actualizó el firmware del router y se ajustó la configuración QoS.'
            })
        });
        assert.equal(resResuelta.status, 200);

        const resCerrada = await fetch(`${baseUrl}/solicitudes/${solicitudCreadaId}/estado`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${tokenCliente}`
            },
            body: JSON.stringify({
                estado: 'cerrada',
                comentario: 'Equipo operando correctamente, conforme'
            })
        });
        const bodyCerrada = await resCerrada.json();
        assert.equal(resCerrada.status, 200);
        assert.equal(bodyCerrada.data.estado, 'cerrada');
    });

    it('GET /api/solicitudes/:id/historial devuelve toda la trazabilidad en orden cronológico', async () => {
        const res = await fetch(`${baseUrl}/solicitudes/${solicitudCreadaId}/historial`, {
            headers: { Authorization: `Bearer ${tokenCliente}` }
        });
        const body = await res.json();

        assert.equal(res.status, 200);
        assert.equal(body.success, true);
        assert.equal(body.data.length, 5);

        const estadosRegistrados = body.data.map((item) => item.estadoNuevo);
        assert.deepEqual(estadosRegistrados, [
            'registrada',
            'asignada',
            'en_proceso',
            'resuelta',
            'cerrada'
        ]);
    });

    it('rechaza paginación fuera de rango y fechas inválidas con código 400', async () => {
        const resLimite = await fetch(`${baseUrl}/solicitudes?limit=51`, {
            headers: { Authorization: `Bearer ${tokenCliente}` }
        });
        assert.equal(resLimite.status, 400);

        const resFecha = await fetch(`${baseUrl}/solicitudes?desde=no-es-fecha`, {
            headers: { Authorization: `Bearer ${tokenCliente}` }
        });
        assert.equal(resFecha.status, 400);

        const resRango = await fetch(`${baseUrl}/solicitudes?desde=2026-12-31&hasta=2026-12-01`, {
            headers: { Authorization: `Bearer ${tokenCliente}` }
        });
        assert.equal(resRango.status, 400);
    });

    it('filtra las solicitudes por rango de fechas y devuelve los metadatos de paginación', async () => {
        const res = await fetch(`${baseUrl}/solicitudes?desde=2020-01-01&hasta=2030-12-31&page=1&limit=10`, {
            headers: { Authorization: `Bearer ${tokenCliente}` }
        });
        const body = await res.json();

        assert.equal(res.status, 200);
        assert.equal(body.meta.page, 1);
        assert.equal(body.meta.limit, 10);
        assert.ok(body.meta.total >= 1);
    });
});