import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    ErrorNegocio,
    calcularFechaLimite,
    esTransicionValida,
    validarPermisoCambioEstado,
    validarReglasAsignacion
} from '../src/services/solicitudes_service.js';

describe('Reglas de negocio del módulo de solicitudes', () => {
    it('calcula correctamente la fecha límite sumando las horas de SLA', () => {
        const base = new Date('2026-12-06T10:00:00.000Z');
        const limiteAlta = calcularFechaLimite(base, 8);
        const limiteMedia = calcularFechaLimite(base, 24);

        assert.equal(limiteAlta.toISOString(), '2026-12-06T18:00:00.000Z');
        assert.equal(limiteMedia.toISOString(), '2026-12-07T10:00:00.000Z');
    });

    it('permite transiciones de estado válidas según el flujo operativo', () => {
        assert.equal(esTransicionValida('registrada', 'aprobada'), true);
        assert.equal(esTransicionValida('registrada', 'asignada'), true);
        assert.equal(esTransicionValida('asignada', 'en_proceso'), true);
        assert.equal(esTransicionValida('en_proceso', 'pendiente_informacion'), true);
        assert.equal(esTransicionValida('en_proceso', 'resuelta'), true);
        assert.equal(esTransicionValida('resuelta', 'cerrada'), true);
    });

    it('rechaza transiciones de estado inválidas o desde estados finales', () => {
        assert.equal(esTransicionValida('registrada', 'cerrada'), false);
        assert.equal(esTransicionValida('registrada', 'resuelta'), false);
        assert.equal(esTransicionValida('cerrada', 'en_proceso'), false);
        assert.equal(esTransicionValida('cancelada', 'asignada'), false);
    });

    it('valida permisos de cambio de estado por rol de usuario', () => {
        assert.equal(validarPermisoCambioEstado('cliente', 'registrada', 'cancelada'), true);
        assert.equal(validarPermisoCambioEstado('cliente', 'resuelta', 'cerrada'), true);
        assert.equal(validarPermisoCambioEstado('cliente', 'asignada', 'en_proceso'), false);
        assert.equal(validarPermisoCambioEstado('cliente', 'en_proceso', 'resuelta'), false);

        assert.equal(validarPermisoCambioEstado('tecnico', 'asignada', 'en_proceso'), true);
        assert.equal(validarPermisoCambioEstado('tecnico', 'en_proceso', 'resuelta'), true);
        assert.equal(validarPermisoCambioEstado('tecnico', 'resuelta', 'cerrada'), false);

        assert.equal(validarPermisoCambioEstado('coordinador', 'registrada', 'aprobada'), true);
        assert.equal(validarPermisoCambioEstado('administrador', 'resuelta', 'cerrada'), true);
    });

    it('aprueba la asignación cuando el técnico cumple especialidad, disponibilidad y capacidad', () => {
        assert.doesNotThrow(() => {
            validarReglasAsignacion({
                solicitud: { estado: 'registrada', especialidadId: 1 },
                tecnico: { activo: true, disponibilidad: 'disponible', especialidadId: 1, cargaMaxima: 5 },
                cargaActual: 2
            });
        });
    });

    it('rechaza asignación si la solicitud está cerrada o cancelada', () => {
        assert.throws(
            () => validarReglasAsignacion({
                solicitud: { estado: 'cerrada', especialidadId: 1 },
                tecnico: { activo: true, disponibilidad: 'disponible', especialidadId: 1, cargaMaxima: 5 },
                cargaActual: 0
            }),
            (error) => error instanceof ErrorNegocio && error.code === 'SOLICITUD_NO_ASIGNABLE'
        );
    });

    it('rechaza asignación si el técnico tiene otra especialidad o alcanzó su carga máxima', () => {
        assert.throws(
            () => validarReglasAsignacion({
                solicitud: { estado: 'registrada', especialidadId: 1 },
                tecnico: { activo: true, disponibilidad: 'disponible', especialidadId: 2, cargaMaxima: 5 },
                cargaActual: 1
            }),
            (error) => error instanceof ErrorNegocio && error.code === 'ESPECIALIDAD_INCOMPATIBLE'
        );

        assert.throws(
            () => validarReglasAsignacion({
                solicitud: { estado: 'registrada', especialidadId: 1 },
                tecnico: { activo: true, disponibilidad: 'disponible', especialidadId: 1, cargaMaxima: 3 },
                cargaActual: 3
            }),
            (error) => error instanceof ErrorNegocio && error.code === 'TECNICO_SIN_CAPACIDAD'
        );
    });
});