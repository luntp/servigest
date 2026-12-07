import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import { requiereRoles } from '../middlewares/roles.js';
import {
    listarParametrosController,
    obtenerParametroController,
    actualizarParametroController
} from '../components/parametros_component.js';

export const rutas_parametros = new Router();

rutas_parametros.get('/parametros', verificarToken, listarParametrosController);
rutas_parametros.get('/parametros/:clave', verificarToken, obtenerParametroController);
rutas_parametros.put('/parametros/:clave', verificarToken, requiereRoles('administrador'), actualizarParametroController);
