import { prisma } from '../database/prisma.js';

const paginar = async (modelo, { filtros = {}, page = 1, limit = 10, orderBy = { id: 'asc' } }) => {
    const skip = (page - 1) * limit;

    const [total, registros] = await Promise.all([
        modelo.count({ where: filtros }),
        modelo.findMany({ where: filtros, orderBy, skip, take: limit })
    ]);

    return {
        registros,
        meta: {
            total,
            page,
            limit,
            totalPaginas: Math.ceil(total / limit) || 1
        }
    };
};

export const listarClientes = async (opciones) => paginar(prisma.cliente, opciones);

export const buscarClientePorId = async (id) => {
    return prisma.cliente.findUnique({ where: { id } });
};

export const crearCliente = async (datos) => {
    return prisma.cliente.create({ data: datos });
};

export const actualizarCliente = async (id, datos) => {
    return prisma.cliente.update({ where: { id }, data: datos });
};

export const desactivarCliente = async (id) => {
    return prisma.cliente.update({ where: { id }, data: { activo: false } });
};

export const listarTecnicos = async (opciones) => paginar(prisma.tecnico, opciones);

export const buscarTecnicoPorId = async (id) => {
    return prisma.tecnico.findUnique({ where: { id } });
};

export const crearTecnico = async (datos) => {
    return prisma.tecnico.create({ data: datos });
};

export const actualizarTecnico = async (id, datos) => {
    return prisma.tecnico.update({ where: { id }, data: datos });
};

export const desactivarTecnico = async (id) => {
    return prisma.tecnico.update({ where: { id }, data: { activo: false } });
};

export const listarEspecialidades = async (opciones) => paginar(prisma.especialidad, opciones);

export const buscarEspecialidadPorId = async (id) => {
    return prisma.especialidad.findUnique({ where: { id } });
};

export const crearEspecialidad = async (datos) => {
    return prisma.especialidad.create({ data: datos });
};

export const actualizarEspecialidad = async (id, datos) => {
    return prisma.especialidad.update({ where: { id }, data: datos });
};

export const desactivarEspecialidad = async (id) => {
    return prisma.especialidad.update({ where: { id }, data: { activo: false } });
};

export const listarCategorias = async (opciones) => paginar(prisma.categoriaServicio, opciones);

export const buscarCategoriaPorId = async (id) => {
    return prisma.categoriaServicio.findUnique({ where: { id } });
};

export const crearCategoria = async (datos) => {
    return prisma.categoriaServicio.create({ data: datos });
};

export const actualizarCategoria = async (id, datos) => {
    return prisma.categoriaServicio.update({ where: { id }, data: datos });
};

export const desactivarCategoria = async (id) => {
    return prisma.categoriaServicio.update({ where: { id }, data: { activo: false } });
};

export const listarParametros = async () => {
    return prisma.parametroOperativo.findMany({ orderBy: { clave: 'asc' } });
};

export const buscarParametroPorClave = async (clave) => {
    return prisma.parametroOperativo.findUnique({ where: { clave } });
};

export const actualizarParametro = async (clave, datos) => {
    return prisma.parametroOperativo.update({ where: { clave }, data: datos });
};
