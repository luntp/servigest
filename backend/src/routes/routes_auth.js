import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import { requiereRoles } from '../middlewares/roles.js';
import {
    loginController,
    perfilController,
    cambiarClaveController,
    restablecerClaveController
} from '../components/auth_component.js';

export const rutas_auth = new Router();

rutas_auth.post('/auth/login', loginController);
rutas_auth.get('/auth/perfil', verificarToken, perfilController);
rutas_auth.patch('/auth/clave', verificarToken, cambiarClaveController);
rutas_auth.patch('/auth/usuarios/:id/clave', verificarToken, requiereRoles('administrador'), restablecerClaveController);
