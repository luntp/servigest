import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import { requiereRoles } from '../middlewares/roles.js';
import {
    listarTecnicosController,
    obtenerTecnicoController,
    registrarTecnicoController,
    actualizarTecnicoController,
    desactivarTecnicoController
} from '../components/tecnicos_component.js';

export const rutas_tecnicos = new Router();

const ADMINISTRADORES = ['administrador'];
const CONSULTA = ['administrador', 'coordinador'];

rutas_tecnicos.get('/tecnicos', verificarToken, requiereRoles(...CONSULTA), listarTecnicosController);
rutas_tecnicos.get('/tecnicos/:id', verificarToken, requiereRoles(...CONSULTA), obtenerTecnicoController);
rutas_tecnicos.post('/tecnicos', verificarToken, requiereRoles(...ADMINISTRADORES), registrarTecnicoController);
rutas_tecnicos.put('/tecnicos/:id', verificarToken, requiereRoles(...ADMINISTRADORES), actualizarTecnicoController);
rutas_tecnicos.delete('/tecnicos/:id', verificarToken, requiereRoles(...ADMINISTRADORES), desactivarTecnicoController);
