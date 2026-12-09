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

const ADMINISTRADORES = ['administrador'];

rutas_especialidades.get('/especialidades', verificarToken, listarEspecialidadesController);
rutas_especialidades.get('/especialidades/:id', verificarToken, obtenerEspecialidadController);
rutas_especialidades.post('/especialidades', verificarToken, requiereRoles(...ADMINISTRADORES), registrarEspecialidadController);
rutas_especialidades.put('/especialidades/:id', verificarToken, requiereRoles(...ADMINISTRADORES), actualizarEspecialidadController);
rutas_especialidades.delete('/especialidades/:id', verificarToken, requiereRoles(...ADMINISTRADORES), desactivarEspecialidadController);
