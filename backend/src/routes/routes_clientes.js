import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import { requiereRoles } from '../middlewares/roles.js';
import {
    listarClientesController,
    obtenerClienteController,
    registrarClienteController,
    actualizarClienteController,
    desactivarClienteController
} from '../components/clientes_component.js';

export const rutas_clientes = new Router();

const ADMINISTRADORES = ['administrador'];
const CONSULTA = ['administrador', 'coordinador'];

rutas_clientes.get('/clientes', verificarToken, requiereRoles(...CONSULTA), listarClientesController);
rutas_clientes.get('/clientes/:id', verificarToken, requiereRoles(...CONSULTA), obtenerClienteController);
rutas_clientes.post('/clientes', verificarToken, requiereRoles(...ADMINISTRADORES), registrarClienteController);
rutas_clientes.put('/clientes/:id', verificarToken, requiereRoles(...ADMINISTRADORES), actualizarClienteController);
rutas_clientes.delete('/clientes/:id', verificarToken, requiereRoles(...ADMINISTRADORES), desactivarClienteController);
