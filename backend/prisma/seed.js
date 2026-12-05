import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const HORAS_POR_PRIORIDAD = {
    critica: 4,
    alta: 8,
    media: 24,
    baja: 72
};

const sumarHoras = (fecha, horas) => new Date(fecha.getTime() + (horas * 60 * 60 * 1000));

const limpiarBase = async () => {
    await prisma.notificacion.deleteMany();
    await prisma.historialSolicitud.deleteMany();
    await prisma.asignacion.deleteMany();
    await prisma.solicitud.deleteMany();
    await prisma.usuario.deleteMany();
    await prisma.tecnico.deleteMany();
    await prisma.cliente.deleteMany();
    await prisma.categoriaServicio.deleteMany();
    await prisma.especialidad.deleteMany();
    await prisma.parametroOperativo.deleteMany();
};

const cargarDatos = async () => {
    await limpiarBase();

    const redes = await prisma.especialidad.create({
        data: { nombre: 'Redes y conectividad', descripcion: 'Configuración de red, routers y switches' }
    });
    const hardware = await prisma.especialidad.create({
        data: { nombre: 'Hardware', descripcion: 'Reparación y mantenimiento de equipos' }
    });
    const software = await prisma.especialidad.create({
        data: { nombre: 'Software', descripcion: 'Instalación y soporte de sistemas' }
    });

    const categoriaRed = await prisma.categoriaServicio.create({
        data: { nombre: 'Mantenimiento de red', especialidadId: redes.id }
    });
    const categoriaEquipo = await prisma.categoriaServicio.create({
        data: { nombre: 'Reparación de equipo', especialidadId: hardware.id }
    });
    const categoriaSistema = await prisma.categoriaServicio.create({
        data: { nombre: 'Soporte de sistema', especialidadId: software.id }
    });

    const clienteUno = await prisma.cliente.create({
        data: {
            nombre: 'Distribuidora Andina',
            ruc: '0991234567001',
            correo: 'contacto@andina.ec',
            telefono: '0991234567',
            sede: 'Guayaquil - Norte'
        }
    });
    const clienteDos = await prisma.cliente.create({
        data: {
            nombre: 'Textiles del Pacífico',
            ruc: '0998765432001',
            correo: 'sistemas@pacifico.ec',
            telefono: '0987654321',
            sede: 'Guayaquil - Sur'
        }
    });
    const clienteTres = await prisma.cliente.create({
        data: {
            nombre: 'Alimentos Guayas',
            ruc: '0995554443001',
            correo: 'ti@guayas.ec',
            telefono: '0975554443',
            sede: 'Durán'
        }
    });

    const tecnicoUno = await prisma.tecnico.create({
        data: {
            nombre: 'Anibal Chica',
            correo: 'anibal@servigest.ec',
            telefono: '0991112233',
            especialidadId: redes.id,
            disponibilidad: 'disponible',
            cargaMaxima: 5
        }
    });
    const tecnicoDos = await prisma.tecnico.create({
        data: {
            nombre: 'John Taday',
            correo: 'john@servigest.ec',
            telefono: '0994445566',
            especialidadId: hardware.id,
            disponibilidad: 'disponible',
            cargaMaxima: 4
        }
    });
    const tecnicoTres = await prisma.tecnico.create({
        data: {
            nombre: 'Xavier Salazar',
            correo: 'xavier@servigest.ec',
            telefono: '0997778899',
            especialidadId: software.id,
            disponibilidad: 'ocupado',
            cargaMaxima: 3
        }
    });

    const claveHash = bcrypt.hashSync('1234', 10);

    await prisma.usuario.create({
        data: { nombre: 'Andrea Salazar', correo: 'admin@servigest.ec', claveHash, rol: 'administrador' }
    });
    const coordinador = await prisma.usuario.create({
        data: { nombre: 'Damian Luis', correo: 'coordinador@servigest.ec', claveHash, rol: 'coordinador' }
    });
    const usuarioTecnico = await prisma.usuario.create({
        data: { nombre: 'Anibal Chica', correo: 'tecnico@servigest.ec', claveHash, rol: 'tecnico', tecnicoId: tecnicoUno.id }
    });
    const usuarioCliente = await prisma.usuario.create({
        data: { nombre: 'Xavier Salazar', correo: 'cliente@servigest.ec', claveHash, rol: 'cliente', clienteId: clienteUno.id }
    });

    await prisma.parametroOperativo.createMany({
        data: [
            { clave: 'horas_critica', valor: '4', descripcion: 'Horas de atención para prioridad crítica' },
            { clave: 'horas_alta', valor: '8', descripcion: 'Horas de atención para prioridad alta' },
            { clave: 'horas_media', valor: '24', descripcion: 'Horas de atención para prioridad media' },
            { clave: 'horas_baja', valor: '72', descripcion: 'Horas de atención para prioridad baja' }
        ]
    });

    const ahora = new Date();

    const solicitudUno = await prisma.solicitud.create({
        data: {
            codigo: 'SOL-2026-0001',
            clienteId: clienteUno.id,
            categoriaId: categoriaRed.id,
            especialidadId: redes.id,
            prioridad: 'alta',
            descripcion: 'El switch principal de la oficina pierde conexión cada 10 minutos.',
            sede: 'Guayaquil - Norte',
            equipo: 'Switch Cisco 24 puertos',
            estado: 'registrada',
            fechaRegistro: new Date(ahora.getTime() - (2 * 60 * 60 * 1000)),
            fechaLimite: sumarHoras(new Date(ahora.getTime() - (2 * 60 * 60 * 1000)), HORAS_POR_PRIORIDAD.alta)
        }
    });
    await prisma.historialSolicitud.create({
        data: {
            solicitudId: solicitudUno.id,
            estadoNuevo: 'registrada',
            usuarioId: usuarioCliente.id,
            comentario: 'Registro de la solicitud'
        }
    });

    const solicitudDos = await prisma.solicitud.create({
        data: {
            codigo: 'SOL-2026-0002',
            clienteId: clienteUno.id,
            categoriaId: categoriaEquipo.id,
            especialidadId: hardware.id,
            prioridad: 'media',
            descripcion: 'Dos computadoras de contabilidad no encienden después del corte de luz.',
            sede: 'Guayaquil - Norte',
            equipo: 'PC de escritorio HP',
            estado: 'asignada',
            tecnicoId: tecnicoDos.id,
            fechaRegistro: new Date(ahora.getTime() - (5 * 60 * 60 * 1000)),
            fechaLimite: sumarHoras(new Date(ahora.getTime() - (5 * 60 * 60 * 1000)), HORAS_POR_PRIORIDAD.media)
        }
    });
    await prisma.historialSolicitud.createMany({
        data: [
            { solicitudId: solicitudDos.id, estadoNuevo: 'registrada', usuarioId: usuarioCliente.id, comentario: 'Registro de la solicitud' },
            { solicitudId: solicitudDos.id, estadoAnterior: 'registrada', estadoNuevo: 'asignada', usuarioId: coordinador.id, comentario: 'Asignación al técnico John Taday' }
        ]
    });
    await prisma.asignacion.create({
        data: { solicitudId: solicitudDos.id, tecnicoId: tecnicoDos.id, asignadoPor: coordinador.id, motivo: 'Especialidad de hardware' }
    });

    const solicitudTres = await prisma.solicitud.create({
        data: {
            codigo: 'SOL-2026-0003',
            clienteId: clienteDos.id,
            categoriaId: categoriaRed.id,
            especialidadId: redes.id,
            prioridad: 'critica',
            descripcion: 'La red del área de producción está caída y detiene la línea de empaque.',
            sede: 'Guayaquil - Sur',
            equipo: 'Router principal',
            estado: 'en_proceso',
            tecnicoId: tecnicoUno.id,
            fechaRegistro: new Date(ahora.getTime() - (6 * 60 * 60 * 1000)),
            fechaLimite: sumarHoras(new Date(ahora.getTime() - (6 * 60 * 60 * 1000)), HORAS_POR_PRIORIDAD.critica)
        }
    });
    await prisma.historialSolicitud.createMany({
        data: [
            { solicitudId: solicitudTres.id, estadoNuevo: 'registrada', usuarioId: usuarioCliente.id, comentario: 'Registro de la solicitud' },
            { solicitudId: solicitudTres.id, estadoAnterior: 'registrada', estadoNuevo: 'asignada', usuarioId: coordinador.id, comentario: 'Asignación al técnico Anibal Chica' },
            { solicitudId: solicitudTres.id, estadoAnterior: 'asignada', estadoNuevo: 'en_proceso', usuarioId: usuarioTecnico.id, comentario: 'Inicio de la atención' }
        ]
    });
    await prisma.asignacion.create({
        data: { solicitudId: solicitudTres.id, tecnicoId: tecnicoUno.id, asignadoPor: coordinador.id, motivo: 'Especialidad de redes' }
    });

    const solicitudCuatro = await prisma.solicitud.create({
        data: {
            codigo: 'SOL-2026-0004',
            clienteId: clienteDos.id,
            categoriaId: categoriaSistema.id,
            especialidadId: software.id,
            prioridad: 'baja',
            descripcion: 'Actualización del sistema de facturación en tres equipos.',
            sede: 'Guayaquil - Sur',
            equipo: 'Servidor de facturación',
            estado: 'resuelta',
            tecnicoId: tecnicoTres.id,
            fechaRegistro: new Date(ahora.getTime() - (48 * 60 * 60 * 1000)),
            fechaLimite: sumarHoras(new Date(ahora.getTime() - (48 * 60 * 60 * 1000)), HORAS_POR_PRIORIDAD.baja),
            fechaCierre: new Date(ahora.getTime() - (24 * 60 * 60 * 1000)),
            resolucion: 'Se actualizó el sistema y se verificó el funcionamiento en los tres equipos.'
        }
    });
    await prisma.historialSolicitud.createMany({
        data: [
            { solicitudId: solicitudCuatro.id, estadoNuevo: 'registrada', usuarioId: usuarioCliente.id, comentario: 'Registro de la solicitud' },
            { solicitudId: solicitudCuatro.id, estadoAnterior: 'registrada', estadoNuevo: 'asignada', usuarioId: coordinador.id, comentario: 'Asignación al técnico Xavier Salazar' },
            { solicitudId: solicitudCuatro.id, estadoAnterior: 'asignada', estadoNuevo: 'en_proceso', usuarioId: usuarioTecnico.id, comentario: 'Inicio de la atención' },
            { solicitudId: solicitudCuatro.id, estadoAnterior: 'en_proceso', estadoNuevo: 'resuelta', usuarioId: usuarioTecnico.id, comentario: 'Sistema actualizado y verificado' }
        ]
    });
    await prisma.asignacion.create({
        data: { solicitudId: solicitudCuatro.id, tecnicoId: tecnicoTres.id, asignadoPor: coordinador.id, motivo: 'Especialidad de software' }
    });

    const solicitudCinco = await prisma.solicitud.create({
        data: {
            codigo: 'SOL-2026-0005',
            clienteId: clienteTres.id,
            categoriaId: categoriaEquipo.id,
            especialidadId: hardware.id,
            prioridad: 'media',
            descripcion: 'Mantenimiento preventivo de las impresoras de la bodega.',
            sede: 'Durán',
            equipo: 'Impresoras de bodega',
            estado: 'cerrada',
            tecnicoId: tecnicoDos.id,
            fechaRegistro: new Date(ahora.getTime() - (120 * 60 * 60 * 1000)),
            fechaLimite: sumarHoras(new Date(ahora.getTime() - (120 * 60 * 60 * 1000)), HORAS_POR_PRIORIDAD.media),
            fechaCierre: new Date(ahora.getTime() - (96 * 60 * 60 * 1000)),
            resolucion: 'Se realizó la limpieza y calibración de las impresoras sin novedades.'
        }
    });
    await prisma.historialSolicitud.createMany({
        data: [
            { solicitudId: solicitudCinco.id, estadoNuevo: 'registrada', usuarioId: usuarioCliente.id, comentario: 'Registro de la solicitud' },
            { solicitudId: solicitudCinco.id, estadoAnterior: 'registrada', estadoNuevo: 'asignada', usuarioId: coordinador.id, comentario: 'Asignación al técnico John Taday' },
            { solicitudId: solicitudCinco.id, estadoAnterior: 'asignada', estadoNuevo: 'resuelta', usuarioId: usuarioTecnico.id, comentario: 'Mantenimiento realizado' },
            { solicitudId: solicitudCinco.id, estadoAnterior: 'resuelta', estadoNuevo: 'cerrada', usuarioId: coordinador.id, comentario: 'Cierre con conformidad del cliente' }
        ]
    });

    const solicitudSeis = await prisma.solicitud.create({
        data: {
            codigo: 'SOL-2026-0006',
            clienteId: clienteTres.id,
            categoriaId: categoriaRed.id,
            especialidadId: redes.id,
            prioridad: 'baja',
            descripcion: 'Solicitud de visita para revisar el cableado del segundo piso.',
            sede: 'Durán',
            equipo: 'Cableado estructurado',
            estado: 'cancelada',
            fechaRegistro: new Date(ahora.getTime() - (72 * 60 * 60 * 1000)),
            fechaLimite: sumarHoras(new Date(ahora.getTime() - (72 * 60 * 60 * 1000)), HORAS_POR_PRIORIDAD.baja)
        }
    });
    await prisma.historialSolicitud.createMany({
        data: [
            { solicitudId: solicitudSeis.id, estadoNuevo: 'registrada', usuarioId: usuarioCliente.id, comentario: 'Registro de la solicitud' },
            { solicitudId: solicitudSeis.id, estadoAnterior: 'registrada', estadoNuevo: 'cancelada', usuarioId: coordinador.id, comentario: 'Cancelada a pedido del cliente' }
        ]
    });

    await prisma.notificacion.createMany({
        data: [
            { usuarioId: usuarioCliente.id, solicitudId: solicitudDos.id, tipo: 'asignacion', mensaje: 'Tu solicitud SOL-2026-0002 fue asignada a un técnico.' },
            { usuarioId: usuarioCliente.id, solicitudId: solicitudCuatro.id, tipo: 'estado', mensaje: 'Tu solicitud SOL-2026-0004 cambió al estado resuelta.' },
            { usuarioId: coordinador.id, solicitudId: solicitudUno.id, tipo: 'registro', mensaje: 'Nueva solicitud SOL-2026-0001 registrada.' },
            { usuarioId: usuarioTecnico.id, solicitudId: solicitudTres.id, tipo: 'asignacion', mensaje: 'Se te asignó la solicitud SOL-2026-0003.' }
        ]
    });

    console.log('Datos iniciales cargados');
};

cargarDatos()
    .catch((error) => {
        console.error('Error al cargar los datos iniciales:', error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
