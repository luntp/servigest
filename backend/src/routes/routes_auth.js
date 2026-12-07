import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import { loginController, perfilController } from '../components/auth_component.js';

export const rutas_auth = new Router();

rutas_auth.post('/auth/login', loginController);
rutas_auth.get('/auth/perfil', verificarToken, perfilController);
