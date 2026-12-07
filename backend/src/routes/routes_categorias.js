import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import { requiereRoles } from '../middlewares/roles.js';
import {
    listarCategoriasController,
    obtenerCategoriaController,
    registrarCategoriaController,
    actualizarCategoriaController,
    desactivarCategoriaController
} from '../components/categorias_component.js';

export const rutas_categorias = new Router();

const EDITORES = ['administrador', 'coordinador'];

rutas_categorias.get('/categorias', verificarToken, listarCategoriasController);
rutas_categorias.get('/categorias/:id', verificarToken, obtenerCategoriaController);
rutas_categorias.post('/categorias', verificarToken, requiereRoles(...EDITORES), registrarCategoriaController);
rutas_categorias.put('/categorias/:id', verificarToken, requiereRoles(...EDITORES), actualizarCategoriaController);
rutas_categorias.delete('/categorias/:id', verificarToken, requiereRoles(...EDITORES), desactivarCategoriaController);
