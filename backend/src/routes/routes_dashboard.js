import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import { requiereRoles } from '../middlewares/roles.js';
import { getIndicadores } from '../components/dashboard_component.js';

export const rutas_dashboard = new Router();

rutas_dashboard.get('/dashboard/indicadores', verificarToken, requiereRoles('administrador', 'coordinador'), getIndicadores);