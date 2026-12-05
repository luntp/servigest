-- CreateTable
CREATE TABLE `usuarios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(100) NOT NULL,
    `correo` VARCHAR(100) NOT NULL,
    `claveHash` VARCHAR(255) NOT NULL,
    `rol` ENUM('administrador', 'coordinador', 'tecnico', 'cliente') NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `clienteId` INTEGER NULL,
    `tecnicoId` INTEGER NULL,
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `usuarios_correo_key`(`correo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `clientes` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(100) NOT NULL,
    `ruc` VARCHAR(13) NOT NULL,
    `correo` VARCHAR(100) NOT NULL,
    `telefono` VARCHAR(15) NOT NULL,
    `sede` VARCHAR(100) NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `clientes_ruc_key`(`ruc`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `especialidades` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(100) NOT NULL,
    `descripcion` VARCHAR(255) NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `especialidades_nombre_key`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `categorias_servicio` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(100) NOT NULL,
    `especialidadId` INTEGER NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `categorias_servicio_nombre_especialidadId_key`(`nombre`, `especialidadId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tecnicos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(100) NOT NULL,
    `correo` VARCHAR(100) NOT NULL,
    `telefono` VARCHAR(15) NOT NULL,
    `especialidadId` INTEGER NOT NULL,
    `disponibilidad` ENUM('disponible', 'ocupado', 'inactivo') NOT NULL DEFAULT 'disponible',
    `cargaMaxima` INTEGER NOT NULL DEFAULT 5,
    `activo` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `tecnicos_correo_key`(`correo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `parametros_operativos` (
    `clave` VARCHAR(50) NOT NULL,
    `valor` VARCHAR(100) NOT NULL,
    `descripcion` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`clave`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `solicitudes` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `codigo` VARCHAR(20) NOT NULL,
    `clienteId` INTEGER NOT NULL,
    `categoriaId` INTEGER NOT NULL,
    `especialidadId` INTEGER NOT NULL,
    `prioridad` ENUM('critica', 'alta', 'media', 'baja') NOT NULL,
    `descripcion` VARCHAR(500) NOT NULL,
    `sede` VARCHAR(100) NOT NULL,
    `equipo` VARCHAR(100) NOT NULL,
    `adjunto` VARCHAR(255) NULL,
    `estado` ENUM('registrada', 'aprobada', 'asignada', 'en_proceso', 'pendiente_informacion', 'resuelta', 'cerrada', 'cancelada') NOT NULL DEFAULT 'registrada',
    `tecnicoId` INTEGER NULL,
    `fechaRegistro` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `fechaLimite` DATETIME(3) NOT NULL,
    `fechaCierre` DATETIME(3) NULL,
    `resolucion` VARCHAR(500) NULL,

    UNIQUE INDEX `solicitudes_codigo_key`(`codigo`),
    INDEX `solicitudes_estado_prioridad_fechaRegistro_idx`(`estado`, `prioridad`, `fechaRegistro`),
    INDEX `solicitudes_clienteId_idx`(`clienteId`),
    INDEX `solicitudes_tecnicoId_idx`(`tecnicoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `asignaciones` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `solicitudId` INTEGER NOT NULL,
    `tecnicoId` INTEGER NOT NULL,
    `asignadoPor` INTEGER NOT NULL,
    `motivo` VARCHAR(255) NULL,
    `fecha` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `activa` BOOLEAN NOT NULL DEFAULT true,

    INDEX `asignaciones_solicitudId_activa_idx`(`solicitudId`, `activa`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `historial_solicitud` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `solicitudId` INTEGER NOT NULL,
    `estadoAnterior` ENUM('registrada', 'aprobada', 'asignada', 'en_proceso', 'pendiente_informacion', 'resuelta', 'cerrada', 'cancelada') NULL,
    `estadoNuevo` ENUM('registrada', 'aprobada', 'asignada', 'en_proceso', 'pendiente_informacion', 'resuelta', 'cerrada', 'cancelada') NOT NULL,
    `usuarioId` INTEGER NOT NULL,
    `fecha` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `comentario` VARCHAR(255) NULL,

    INDEX `historial_solicitud_solicitudId_fecha_idx`(`solicitudId`, `fecha`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notificaciones` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `usuarioId` INTEGER NOT NULL,
    `solicitudId` INTEGER NULL,
    `tipo` VARCHAR(50) NOT NULL,
    `mensaje` VARCHAR(255) NOT NULL,
    `leida` BOOLEAN NOT NULL DEFAULT false,
    `fecha` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `notificaciones_usuarioId_leida_idx`(`usuarioId`, `leida`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `clientes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_tecnicoId_fkey` FOREIGN KEY (`tecnicoId`) REFERENCES `tecnicos`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `categorias_servicio` ADD CONSTRAINT `categorias_servicio_especialidadId_fkey` FOREIGN KEY (`especialidadId`) REFERENCES `especialidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tecnicos` ADD CONSTRAINT `tecnicos_especialidadId_fkey` FOREIGN KEY (`especialidadId`) REFERENCES `especialidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `solicitudes` ADD CONSTRAINT `solicitudes_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `clientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `solicitudes` ADD CONSTRAINT `solicitudes_categoriaId_fkey` FOREIGN KEY (`categoriaId`) REFERENCES `categorias_servicio`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `solicitudes` ADD CONSTRAINT `solicitudes_especialidadId_fkey` FOREIGN KEY (`especialidadId`) REFERENCES `especialidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `solicitudes` ADD CONSTRAINT `solicitudes_tecnicoId_fkey` FOREIGN KEY (`tecnicoId`) REFERENCES `tecnicos`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asignaciones` ADD CONSTRAINT `asignaciones_solicitudId_fkey` FOREIGN KEY (`solicitudId`) REFERENCES `solicitudes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asignaciones` ADD CONSTRAINT `asignaciones_tecnicoId_fkey` FOREIGN KEY (`tecnicoId`) REFERENCES `tecnicos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asignaciones` ADD CONSTRAINT `asignaciones_asignadoPor_fkey` FOREIGN KEY (`asignadoPor`) REFERENCES `usuarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `historial_solicitud` ADD CONSTRAINT `historial_solicitud_solicitudId_fkey` FOREIGN KEY (`solicitudId`) REFERENCES `solicitudes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `historial_solicitud` ADD CONSTRAINT `historial_solicitud_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notificaciones` ADD CONSTRAINT `notificaciones_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuarios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notificaciones` ADD CONSTRAINT `notificaciones_solicitudId_fkey` FOREIGN KEY (`solicitudId`) REFERENCES `solicitudes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
