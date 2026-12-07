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

const EDITORES = ['administrador', 'coordinador'];

rutas_tecnicos.get('/tecnicos', verificarToken, requiereRoles(...EDITORES), listarTecnicosController);
rutas_tecnicos.get('/tecnicos/:id', verificarToken, requiereRoles(...EDITORES), obtenerTecnicoController);
rutas_tecnicos.post('/tecnicos', verificarToken, requiereRoles(...EDITORES), registrarTecnicoController);
rutas_tecnicos.put('/tecnicos/:id', verificarToken, requiereRoles(...EDITORES), actualizarTecnicoController);
rutas_tecnicos.delete('/tecnicos/:id', verificarToken, requiereRoles(...EDITORES), desactivarTecnicoController);
