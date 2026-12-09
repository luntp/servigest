-- ServiGest - Respaldo completo de la base de datos
-- 10 tablas del modelo y datos de prueba (4 usuarios, 3 clientes, 3 tecnicos, 6 solicitudes).
--
-- Importar desde la consola:
--   mysql -u root -p < base_datos.sql
--
-- Importar desde MySQL Workbench:
--   Server > Data Import > Import from Self-Contained File > seleccionar este archivo
--
-- Este archivo es opcional: "npm run setup" crea la misma base desde las migraciones.

-- MySQL dump 10.13  Distrib 26.10.0, for Win64 (x86_64)
--
-- Host: localhost    Database: servigest_db
-- ------------------------------------------------------
-- Server version	26.10.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'b23deb35-ef3a-11f1-84df-10ffe0d354d6:1-411';

--
-- Current Database: `servigest_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `servigest_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `servigest_db`;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES ('66ff9b67-7f26-418c-a94e-3dc2295d8a41','d42f1e86e413a1b7cc9fc6c7121af10fcec2456f4adf7c9bc7238ae20be8f26e','2026-12-09 20:11:46.303','20261205064805_init',NULL,NULL,'2026-12-09 20:11:44.247',1);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `asignaciones`
--

DROP TABLE IF EXISTS `asignaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `asignaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `solicitudId` int NOT NULL,
  `tecnicoId` int NOT NULL,
  `asignadoPor` int NOT NULL,
  `motivo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `activa` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `asignaciones_solicitudId_activa_idx` (`solicitudId`,`activa`),
  KEY `asignaciones_tecnicoId_fkey` (`tecnicoId`),
  KEY `asignaciones_asignadoPor_fkey` (`asignadoPor`),
  CONSTRAINT `asignaciones_asignadoPor_fkey` FOREIGN KEY (`asignadoPor`) REFERENCES `usuarios` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `asignaciones_solicitudId_fkey` FOREIGN KEY (`solicitudId`) REFERENCES `solicitudes` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `asignaciones_tecnicoId_fkey` FOREIGN KEY (`tecnicoId`) REFERENCES `tecnicos` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `asignaciones`
--

LOCK TABLES `asignaciones` WRITE;
/*!40000 ALTER TABLE `asignaciones` DISABLE KEYS */;
INSERT INTO `asignaciones` VALUES (8,12,5,9,'Especialidad de hardware','2026-12-09 20:57:07.419',1),(9,13,4,9,'Especialidad de redes','2026-12-09 20:57:07.440',1),(10,14,6,9,'Especialidad de software','2026-12-09 20:57:07.481',1);
/*!40000 ALTER TABLE `asignaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categorias_servicio`
--

DROP TABLE IF EXISTS `categorias_servicio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias_servicio` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `especialidadId` int NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `categorias_servicio_nombre_especialidadId_key` (`nombre`,`especialidadId`),
  KEY `categorias_servicio_especialidadId_fkey` (`especialidadId`),
  CONSTRAINT `categorias_servicio_especialidadId_fkey` FOREIGN KEY (`especialidadId`) REFERENCES `especialidades` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias_servicio`
--

LOCK TABLES `categorias_servicio` WRITE;
/*!40000 ALTER TABLE `categorias_servicio` DISABLE KEYS */;
INSERT INTO `categorias_servicio` VALUES (4,'Mantenimiento de red',4,1),(5,'Reparación de equipo',5,1),(6,'Soporte de sistema',6,1);
/*!40000 ALTER TABLE `categorias_servicio` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clientes`
--

DROP TABLE IF EXISTS `clientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clientes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ruc` varchar(13) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sede` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `creadoEn` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `clientes_ruc_key` (`ruc`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes`
--

LOCK TABLES `clientes` WRITE;
/*!40000 ALTER TABLE `clientes` DISABLE KEYS */;
INSERT INTO `clientes` VALUES (4,'Distribuidora Andina','0991234567001','contacto@andina.ec','0991234567','Guayaquil - Norte',1,'2026-12-09 20:57:07.256'),(5,'Textiles del Pacífico','0998765432001','sistemas@pacifico.ec','0987654321','Guayaquil - Sur',1,'2026-12-09 20:57:07.263'),(6,'Alimentos Guayas','0995554443001','ti@guayas.ec','0975554443','Durán',1,'2026-12-09 20:57:07.269');
/*!40000 ALTER TABLE `clientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `especialidades`
--

DROP TABLE IF EXISTS `especialidades`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `especialidades` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `especialidades_nombre_key` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `especialidades`
--

LOCK TABLES `especialidades` WRITE;
/*!40000 ALTER TABLE `especialidades` DISABLE KEYS */;
INSERT INTO `especialidades` VALUES (4,'Redes y conectividad','Configuración de red, routers y switches',1),(5,'Hardware','Reparación y mantenimiento de equipos',1),(6,'Software','Instalación y soporte de sistemas',1);
/*!40000 ALTER TABLE `especialidades` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `historial_solicitud`
--

DROP TABLE IF EXISTS `historial_solicitud`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `historial_solicitud` (
  `id` int NOT NULL AUTO_INCREMENT,
  `solicitudId` int NOT NULL,
  `estadoAnterior` enum('registrada','aprobada','asignada','en_proceso','pendiente_informacion','resuelta','cerrada','cancelada') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estadoNuevo` enum('registrada','aprobada','asignada','en_proceso','pendiente_informacion','resuelta','cerrada','cancelada') COLLATE utf8mb4_unicode_ci NOT NULL,
  `usuarioId` int NOT NULL,
  `fecha` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `comentario` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `historial_solicitud_solicitudId_fecha_idx` (`solicitudId`,`fecha`),
  KEY `historial_solicitud_usuarioId_fkey` (`usuarioId`),
  CONSTRAINT `historial_solicitud_solicitudId_fkey` FOREIGN KEY (`solicitudId`) REFERENCES `solicitudes` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `historial_solicitud_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuarios` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=58 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `historial_solicitud`
--

LOCK TABLES `historial_solicitud` WRITE;
/*!40000 ALTER TABLE `historial_solicitud` DISABLE KEYS */;
INSERT INTO `historial_solicitud` VALUES (37,11,NULL,'registrada',11,'2026-12-09 20:57:07.399','Registro de la solicitud'),(38,12,NULL,'registrada',11,'2026-12-09 20:57:07.414','Registro de la solicitud'),(39,12,'registrada','asignada',9,'2026-12-09 20:57:07.414','Asignación al técnico John Taday'),(40,13,NULL,'registrada',11,'2026-12-09 20:57:07.432','Registro de la solicitud'),(41,13,'registrada','asignada',9,'2026-12-09 20:57:07.432','Asignación al técnico Anibal Chica'),(42,13,'asignada','en_proceso',10,'2026-12-09 20:57:07.432','Inicio de la atención'),(43,14,NULL,'registrada',11,'2026-12-09 20:57:07.466','Registro de la solicitud'),(44,14,'registrada','asignada',9,'2026-12-09 20:57:07.466','Asignación al técnico Xavier Salazar'),(45,14,'asignada','en_proceso',10,'2026-12-09 20:57:07.466','Inicio de la atención'),(46,14,'en_proceso','resuelta',10,'2026-12-09 20:57:07.466','Sistema actualizado y verificado'),(47,15,NULL,'registrada',11,'2026-12-09 20:57:07.506','Registro de la solicitud'),(48,15,'registrada','asignada',9,'2026-12-09 20:57:07.506','Asignación al técnico John Taday'),(49,15,'asignada','resuelta',10,'2026-12-09 20:57:07.506','Mantenimiento realizado'),(50,15,'resuelta','cerrada',9,'2026-12-09 20:57:07.506','Cierre con conformidad del cliente'),(51,16,NULL,'registrada',11,'2026-12-09 20:57:07.523','Registro de la solicitud'),(52,16,'registrada','cancelada',9,'2026-12-09 20:57:07.523','Cancelada a pedido del cliente');
/*!40000 ALTER TABLE `historial_solicitud` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notificaciones`
--

DROP TABLE IF EXISTS `notificaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notificaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuarioId` int NOT NULL,
  `solicitudId` int DEFAULT NULL,
  `tipo` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mensaje` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `leida` tinyint(1) NOT NULL DEFAULT '0',
  `fecha` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `notificaciones_usuarioId_leida_idx` (`usuarioId`,`leida`),
  KEY `notificaciones_solicitudId_fkey` (`solicitudId`),
  CONSTRAINT `notificaciones_solicitudId_fkey` FOREIGN KEY (`solicitudId`) REFERENCES `solicitudes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `notificaciones_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuarios` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notificaciones`
--

LOCK TABLES `notificaciones` WRITE;
/*!40000 ALTER TABLE `notificaciones` DISABLE KEYS */;
INSERT INTO `notificaciones` VALUES (30,11,12,'asignacion','Tu solicitud SOL-2026-0002 fue asignada a un técnico.',0,'2026-12-09 20:57:07.529'),(31,11,14,'estado','Tu solicitud SOL-2026-0004 cambió al estado resuelta.',0,'2026-12-09 20:57:07.529'),(32,9,11,'registro','Nueva solicitud SOL-2026-0001 registrada.',0,'2026-12-09 20:57:07.529'),(33,10,13,'asignacion','Se te asignó la solicitud SOL-2026-0003.',0,'2026-12-09 20:57:07.529');
/*!40000 ALTER TABLE `notificaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `parametros_operativos`
--

DROP TABLE IF EXISTS `parametros_operativos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `parametros_operativos` (
  `clave` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `valor` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`clave`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parametros_operativos`
--

LOCK TABLES `parametros_operativos` WRITE;
/*!40000 ALTER TABLE `parametros_operativos` DISABLE KEYS */;
INSERT INTO `parametros_operativos` VALUES ('horas_alta','8','Horas de atención para prioridad alta'),('horas_baja','72','Horas de atención para prioridad baja'),('horas_critica','4','Horas de atención para prioridad crítica'),('horas_media','24','Horas de atención para prioridad media');
/*!40000 ALTER TABLE `parametros_operativos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `solicitudes`
--

DROP TABLE IF EXISTS `solicitudes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `solicitudes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `codigo` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `clienteId` int NOT NULL,
  `categoriaId` int NOT NULL,
  `especialidadId` int NOT NULL,
  `prioridad` enum('critica','alta','media','baja') COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sede` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `equipo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `adjunto` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado` enum('registrada','aprobada','asignada','en_proceso','pendiente_informacion','resuelta','cerrada','cancelada') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'registrada',
  `tecnicoId` int DEFAULT NULL,
  `fechaRegistro` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `fechaLimite` datetime(3) NOT NULL,
  `fechaCierre` datetime(3) DEFAULT NULL,
  `resolucion` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `solicitudes_codigo_key` (`codigo`),
  KEY `solicitudes_estado_prioridad_fechaRegistro_idx` (`estado`,`prioridad`,`fechaRegistro`),
  KEY `solicitudes_clienteId_idx` (`clienteId`),
  KEY `solicitudes_tecnicoId_idx` (`tecnicoId`),
  KEY `solicitudes_categoriaId_fkey` (`categoriaId`),
  KEY `solicitudes_especialidadId_fkey` (`especialidadId`),
  CONSTRAINT `solicitudes_categoriaId_fkey` FOREIGN KEY (`categoriaId`) REFERENCES `categorias_servicio` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `solicitudes_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `clientes` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `solicitudes_especialidadId_fkey` FOREIGN KEY (`especialidadId`) REFERENCES `especialidades` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `solicitudes_tecnicoId_fkey` FOREIGN KEY (`tecnicoId`) REFERENCES `tecnicos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `solicitudes`
--

LOCK TABLES `solicitudes` WRITE;
/*!40000 ALTER TABLE `solicitudes` DISABLE KEYS */;
INSERT INTO `solicitudes` VALUES (11,'SOL-2026-0001',4,4,4,'alta','El switch principal de la oficina pierde conexión cada 10 minutos.','Guayaquil - Norte','Switch Cisco 24 puertos',NULL,'registrada',NULL,'2026-12-09 18:57:07.391','2026-12-10 02:57:07.391',NULL,NULL),(12,'SOL-2026-0002',4,5,5,'media','Dos computadoras de contabilidad no encienden después del corte de luz.','Guayaquil - Norte','PC de escritorio HP',NULL,'asignada',5,'2026-12-09 15:57:07.391','2026-12-10 15:57:07.391',NULL,NULL),(13,'SOL-2026-0003',5,4,4,'critica','La red del área de producción está caída y detiene la línea de empaque.','Guayaquil - Sur','Router principal',NULL,'en_proceso',4,'2026-12-09 14:57:07.391','2026-12-09 18:57:07.391',NULL,NULL),(14,'SOL-2026-0004',5,6,6,'baja','Actualización del sistema de facturación en tres equipos.','Guayaquil - Sur','Servidor de facturación',NULL,'resuelta',6,'2026-12-07 20:57:07.391','2026-12-10 20:57:07.391','2026-12-08 20:57:07.391','Se actualizó el sistema y se verificó el funcionamiento en los tres equipos.'),(15,'SOL-2026-0005',6,5,5,'media','Mantenimiento preventivo de las impresoras de la bodega.','Durán','Impresoras de bodega',NULL,'cerrada',5,'2026-12-04 20:57:07.391','2026-12-05 20:57:07.391','2026-12-05 20:57:07.391','Se realizó la limpieza y calibración de las impresoras sin novedades.'),(16,'SOL-2026-0006',6,4,4,'baja','Solicitud de visita para revisar el cableado del segundo piso.','Durán','Cableado estructurado',NULL,'cancelada',NULL,'2026-12-06 20:57:07.391','2026-12-09 20:57:07.391',NULL,NULL);
/*!40000 ALTER TABLE `solicitudes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tecnicos`
--

DROP TABLE IF EXISTS `tecnicos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tecnicos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL,
  `especialidadId` int NOT NULL,
  `disponibilidad` enum('disponible','ocupado','inactivo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'disponible',
  `cargaMaxima` int NOT NULL DEFAULT '5',
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `tecnicos_correo_key` (`correo`),
  KEY `tecnicos_especialidadId_fkey` (`especialidadId`),
  CONSTRAINT `tecnicos_especialidadId_fkey` FOREIGN KEY (`especialidadId`) REFERENCES `especialidades` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tecnicos`
--

LOCK TABLES `tecnicos` WRITE;
/*!40000 ALTER TABLE `tecnicos` DISABLE KEYS */;
INSERT INTO `tecnicos` VALUES (4,'Anibal Chica','anibal@servigest.ec','0991112233',4,'disponible',5,1),(5,'John Taday','john@servigest.ec','0994445566',5,'disponible',4,1),(6,'Xavier Salazar','xavier@servigest.ec','0997778899',6,'ocupado',3,1);
/*!40000 ALTER TABLE `tecnicos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `claveHash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rol` enum('administrador','coordinador','tecnico','cliente') COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `clienteId` int DEFAULT NULL,
  `tecnicoId` int DEFAULT NULL,
  `creadoEn` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuarios_correo_key` (`correo`),
  KEY `usuarios_clienteId_fkey` (`clienteId`),
  KEY `usuarios_tecnicoId_fkey` (`tecnicoId`),
  CONSTRAINT `usuarios_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `clientes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `usuarios_tecnicoId_fkey` FOREIGN KEY (`tecnicoId`) REFERENCES `tecnicos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (8,'Andrea Salazar','admin@servigest.ec','$2b$10$eXjVaOMGiKa2Eu1s1pXRKu6oxp39BwqPAtOToKBeQMCROEoMIkjwm','administrador',1,NULL,NULL,'2026-12-09 20:57:07.359'),(9,'Damian Luis','coordinador@servigest.ec','$2b$10$eXjVaOMGiKa2Eu1s1pXRKu6oxp39BwqPAtOToKBeQMCROEoMIkjwm','coordinador',1,NULL,NULL,'2026-12-09 20:57:07.365'),(10,'Anibal Chica','tecnico@servigest.ec','$2b$10$eXjVaOMGiKa2Eu1s1pXRKu6oxp39BwqPAtOToKBeQMCROEoMIkjwm','tecnico',1,NULL,4,'2026-12-09 20:57:07.374'),(11,'Xavier Salazar','cliente@servigest.ec','$2b$10$eXjVaOMGiKa2Eu1s1pXRKu6oxp39BwqPAtOToKBeQMCROEoMIkjwm','cliente',1,4,NULL,'2026-12-09 20:57:07.380');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'servigest_db'
--
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 16:11:31
