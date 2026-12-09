import { db_pool_connection } from '../database/pool.js';
import { response_success } from '../responses/response.js';
import { error_bad_request, error_internal } from '../responses/error.js';

const ESTADOS_ABIERTOS = ['registrada', 'aprobada', 'asignada', 'en_proceso', 'pendiente_informacion'];
const ESTADOS_ACTIVOS = ['asignada', 'en_proceso', 'pendiente_informacion'];
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

const numero = (valor) => Number(valor || 0);

const esFechaValida = (valor) => {
    if (!FORMATO_FECHA.test(valor)) return false;

    const [anio, mes, dia] = valor.split('-').map(Number);
    const fecha = new Date(Date.UTC(anio, mes - 1, dia));

    return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
};

const construirFiltro = (consulta) => {
    const desde = String(consulta.desde ?? '').trim();
    const hasta = String(consulta.hasta ?? '').trim();

    if ((desde && !esFechaValida(desde)) || (hasta && !esFechaValida(hasta))) {
        return { error: 'Las fechas deben ser validas y tener el formato AAAA-MM-DD' };
    }

    if (desde && hasta && desde > hasta) {
        return { error: 'La fecha desde no puede ser mayor que la fecha hasta' };
    }

    const condiciones = [];
    const valores = [];

    if (desde) {
        condiciones.push('fechaRegistro >= ?');
        valores.push(desde);
    }

    if (hasta) {
        condiciones.push('fechaRegistro < DATE_ADD(?, INTERVAL 1 DAY)');
        valores.push(hasta);
    }

    return {
        donde: condiciones.length > 0 ? ' WHERE ' + condiciones.join(' AND ') : '',
        valores: valores,
        desde: desde,
        hasta: hasta
    };
};

export const getIndicadores = async (req, res) => {
    try {
        const filtro = construirFiltro(req.query || {});

        if (filtro.error) {
            return res.status(400).json(error_bad_request('FECHAS_INVALIDAS', filtro.error));
        }

        const [filasResumen] = await db_pool_connection.query(
            'SELECT ' +
            'COUNT(*) AS total, ' +
            'SUM(estado IN (?)) AS abiertas, ' +
            "SUM(estado IN ('resuelta', 'cerrada')) AS finalizadas, " +
            'SUM(fechaLimite < UTC_TIMESTAMP() AND estado IN (?)) AS vencidas, ' +
            'SUM(fechaLimite BETWEEN UTC_TIMESTAMP() AND DATE_ADD(UTC_TIMESTAMP(), INTERVAL 24 HOUR) AND estado IN (?)) AS proximas ' +
            'FROM solicitudes' + filtro.donde,
            [ESTADOS_ABIERTOS, ESTADOS_ABIERTOS, ESTADOS_ABIERTOS, ...filtro.valores]
        );
        const resumen = filasResumen[0];

        const [porEstado] = await db_pool_connection.query(
            'SELECT estado, COUNT(*) AS total FROM solicitudes' + filtro.donde + ' GROUP BY estado ORDER BY total DESC',
            filtro.valores
        );

        const [porPrioridad] = await db_pool_connection.query(
            'SELECT prioridad, COUNT(*) AS total FROM solicitudes' + filtro.donde + ' GROUP BY prioridad ORDER BY total DESC',
            filtro.valores
        );

        const condicionCarga = filtro.donde.replace(filtro.donde ? ' WHERE ' : '', '').replace(/fechaRegistro/g, 's.fechaRegistro');
        const [cargaPorTecnico] = await db_pool_connection.query(
            'SELECT t.id AS tecnicoId, t.nombre, t.cargaMaxima AS maximo, ' +
            'SUM(s.estado IN (?)) AS activas ' +
            'FROM tecnicos t ' +
            'LEFT JOIN solicitudes s ON s.tecnicoId = t.id' + (condicionCarga ? ' AND ' + condicionCarga + ' ' : ' ') +
            'GROUP BY t.id, t.nombre, t.cargaMaxima ' +
            'ORDER BY t.nombre',
            [ESTADOS_ACTIVOS, ...filtro.valores]
        );

        const [filasCierre] = await db_pool_connection.query(
            'SELECT ' +
            'AVG(TIMESTAMPDIFF(HOUR, fechaRegistro, fechaCierre)) AS promedioHoras, ' +
            'SUM(fechaCierre IS NOT NULL AND fechaCierre <= fechaLimite) AS enPlazo, ' +
            'SUM(fechaCierre IS NOT NULL) AS cerradas ' +
            'FROM solicitudes' + filtro.donde,
            filtro.valores
        );
        const cierre = filasCierre[0];

        const dondeEvolucion = filtro.donde || ' WHERE fechaRegistro >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 30 DAY)';
        const [porFecha] = await db_pool_connection.query(
            'SELECT DATE(fechaRegistro) AS dia, COUNT(*) AS total ' +
            'FROM solicitudes' + dondeEvolucion +
            ' GROUP BY dia ORDER BY dia',
            filtro.valores
        );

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
            })),
            evolucion: porFecha.map((fila) => ({
                fecha: fila.dia instanceof Date ? fila.dia.toISOString().slice(0, 10) : String(fila.dia).slice(0, 10),
                total: numero(fila.total)
            })),
            filtros: { desde: filtro.desde, hasta: filtro.hasta }
        }, 'Indicadores del dashboard'));
    } catch (error) {
        console.error('Error al obtener los indicadores:', error);
        res.status(500).json(error_internal('No se pudieron obtener los indicadores'));
    }
}
