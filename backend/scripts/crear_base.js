import { createConnection } from 'mysql2/promise';
import { HOST_DB, USER_DB, PASSWORD_DB, NAME_DB, PORT_DB } from '../src/config/config.js';

//explicar el error de conexion en castellano
const detalleError = (error) => {
    const mensaje = error.message || '';
    if (mensaje.includes('caching_sha2_password') || mensaje.includes('Access denied')) {
        return 'Usuario o clave incorrectos';
    }

    const codigo = error.code || (error.errors && error.errors[0] ? error.errors[0].code : '');
    if (codigo === 'ECONNREFUSED') {
        return 'No hay un servidor MySQL escuchando en ' + HOST_DB + ':' + PORT_DB + '. Revise que este encendido y que el puerto sea el correcto.';
    }
    if (codigo === 'ENOTFOUND') {
        return 'No existe el host ' + HOST_DB + '. Revise DB_HOST.';
    }
    if (codigo === 'ETIMEDOUT' || codigo === 'EHOSTUNREACH') {
        return 'El servidor MySQL no responde.';
    }

    return mensaje || codigo || 'Error desconocido';
}

//crear la base de datos en MySQL si todavia no existe
const crearBase = async () => {
    if (!NAME_DB) {
        console.error('No se encontro la configuracion de la base de datos.');
        console.error('Copie el archivo .env.example como .env y complete DB_USER, DB_PASSWORD y DB_NAME.');
        process.exit(1);
    }

    try {
        const conexion = await createConnection({
            host: HOST_DB,
            user: USER_DB,
            password: PASSWORD_DB,
            port: PORT_DB
        });

        await conexion.query('CREATE DATABASE IF NOT EXISTS `' + NAME_DB + '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        await conexion.end();
        console.log('Base de datos ' + NAME_DB + ' lista');

    } catch (error) {
        console.error('No se pudo conectar a MySQL.');
        console.error('Usuario: ' + USER_DB + ' | Host: ' + HOST_DB + ' | Puerto: ' + PORT_DB);
        console.error('Detalle: ' + detalleError(error));
        console.error('Revise DB_HOST, DB_USER, DB_PASSWORD y DB_PORT en el archivo .env');
        process.exit(1);
    }
}

crearBase();
