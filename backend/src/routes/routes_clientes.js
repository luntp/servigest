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

const EDITORES = ['administrador', 'coordinador'];

rutas_clientes.get('/clientes', verificarToken, requiereRoles(...EDITORES), listarClientesController);
rutas_clientes.get('/clientes/:id', verificarToken, requiereRoles(...EDITORES), obtenerClienteController);
rutas_clientes.post('/clientes', verificarToken, requiereRoles(...EDITORES), registrarClienteController);
rutas_clientes.put('/clientes/:id', verificarToken, requiereRoles(...EDITORES), actualizarClienteController);
rutas_clientes.delete('/clientes/:id', verificarToken, requiereRoles(...EDITORES), desactivarClienteController);
