import { db_pool_connection } from '../database/pool.js';
import { response_success } from '../responses/response.js';
import { error_internal } from '../responses/error.js';

const ESTADOS_ABIERTOS = ['registrada', 'aprobada', 'asignada', 'en_proceso', 'pendiente_informacion'];
const ESTADOS_ACTIVOS = ['asignada', 'en_proceso', 'pendiente_informacion'];

const numero = (valor) => Number(valor || 0);

export const getIndicadores = async (req, res) => {
    try {
        const [filasResumen] = await db_pool_connection.query(
            'SELECT ' +
            'COUNT(*) AS total, ' +
            'SUM(estado IN (?)) AS abiertas, ' +
            "SUM(estado IN ('resuelta', 'cerrada')) AS finalizadas, " +
            'SUM(fechaLimite < UTC_TIMESTAMP() AND estado IN (?)) AS vencidas, ' +
            'SUM(fechaLimite BETWEEN UTC_TIMESTAMP() AND DATE_ADD(UTC_TIMESTAMP(), INTERVAL 24 HOUR) AND estado IN (?)) AS proximas ' +
            'FROM solicitudes',
            [ESTADOS_ABIERTOS, ESTADOS_ABIERTOS, ESTADOS_ABIERTOS]
        );
        const resumen = filasResumen[0];

        const [porEstado] = await db_pool_connection.query(
            'SELECT estado, COUNT(*) AS total FROM solicitudes GROUP BY estado ORDER BY total DESC'
        );

        const [porPrioridad] = await db_pool_connection.query(
            'SELECT prioridad, COUNT(*) AS total FROM solicitudes GROUP BY prioridad ORDER BY total DESC'
        );

        const [cargaPorTecnico] = await db_pool_connection.query(
            'SELECT t.id AS tecnicoId, t.nombre, t.cargaMaxima AS maximo, ' +
            'SUM(s.estado IN (?)) AS activas ' +
            'FROM tecnicos t ' +
            'LEFT JOIN solicitudes s ON s.tecnicoId = t.id ' +
            'GROUP BY t.id, t.nombre, t.cargaMaxima ' +
            'ORDER BY t.nombre',
            [ESTADOS_ACTIVOS]
        );

        const [filasCierre] = await db_pool_connection.query(
            'SELECT ' +
            'AVG(TIMESTAMPDIFF(HOUR, fechaRegistro, fechaCierre)) AS promedioHoras, ' +
            'SUM(fechaCierre IS NOT NULL AND fechaCierre <= fechaLimite) AS enPlazo, ' +
            'SUM(fechaCierre IS NOT NULL) AS cerradas ' +
            'FROM solicitudes'
        );
        const cierre = filasCierre[0];

        const cerradas = numero(cierre.cerradas);
        const enPlazo = numero(cierre.enPlazo);
        const cumplimiento = cerradas > 0 ? Math.round((enPlazo * 100) / cerradas) : 0;

        res.status(200).json(response_success({
            totalSolicitudes: numero(resumen.total),
            abiertas: numero(resumen.abiertas),
            finalizadas: numero(resumen.finalizadas),
            vencidas: numero(resumen.vencidas),
            proximasAVencer: numero(resumen.proximas),
            cumplimiento: cumplimiento,
            promedioHoras: Math.round(numero(cierre.promedioHoras) * 10) / 10,
            porEstado: porEstado.map((fila) => ({ estado: fila.estado, total: numero(fila.total) })),
            porPrioridad: porPrioridad.map((fila) => ({ prioridad: fila.prioridad, total: numero(fila.total) })),
            cargaPorTecnico: cargaPorTecnico.map((fila) => ({
                tecnicoId: fila.tecnicoId,
                nombre: fila.nombre,
                activas: numero(fila.activas),
                maximo: numero(fila.maximo)
            }))
        }, 'Indicadores del dashboard'));
    } catch (error) {
        console.error('Error al obtener los indicadores:', error);
        res.status(500).json(error_internal('No se pudieron obtener los indicadores'));
    }
}