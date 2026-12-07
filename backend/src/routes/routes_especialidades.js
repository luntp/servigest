import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import { requiereRoles } from '../middlewares/roles.js';
import {
    listarEspecialidadesController,
    obtenerEspecialidadController,
    registrarEspecialidadController,
    actualizarEspecialidadController,
    desactivarEspecialidadController
} from '../components/especialidades_component.js';

export const rutas_especialidades = new Router();

const EDITORES = ['administrador', 'coordinador'];

rutas_especialidades.get('/especialidades', verificarToken, listarEspecialidadesController);
rutas_especialidades.get('/especialidades/:id', verificarToken, obtenerEspecialidadController);
rutas_especialidades.post('/especialidades', verificarToken, requiereRoles(...EDITORES), registrarEspecialidadController);
rutas_especialidades.put('/especialidades/:id', verificarToken, requiereRoles(...EDITORES), actualizarEspecialidadController);
rutas_especialidades.delete('/especialidades/:id', verificarToken, requiereRoles(...EDITORES), desactivarEspecialidadController);
