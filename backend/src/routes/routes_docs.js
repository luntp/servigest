import { Router } from 'express';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { error_internal } from '../responses/error.js';

const RUTA_OPENAPI = fileURLToPath(new URL('../../../docs/openapi.yaml', import.meta.url));

const paginaSwagger = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>ServiGest - Documentacion de la API</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css">
    <style>
        body { margin: 0; font-family: sans-serif, Arial; background: #ffffff; }
        .barra { padding: 0.9rem 1.4rem; background: #212529; color: #ffffff; }
        .barra strong { font-size: 1rem; }
        .barra span { display: block; color: #adb5bd; font-size: 0.8rem; }
        #respaldo { display: none; padding: 2rem 1.4rem; }
        #respaldo a { color: #0d6efd; }
    </style>
</head>
<body>
    <div class="barra">
        <strong>ServiGest - Documentacion de la API</strong>
        <span>Contrato OpenAPI 3.0.3</span>
    </div>
    <div id="swagger-ui"></div>
    <div id="respaldo">
        <p>No se pudo cargar la interfaz de Swagger porque hace falta conexion a internet.</p>
        <p>El contrato se puede leer igual en <a href="/api/openapi.yaml">/api/openapi.yaml</a>.</p>
    </div>
    <script src="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
    <script>
        if (window.SwaggerUIBundle) {
            window.SwaggerUIBundle({
                url: '/api/openapi.yaml',
                dom_id: '#swagger-ui',
                deepLinking: true,
                presets: [window.SwaggerUIBundle.presets.apis]
            });
        } else {
            document.getElementById('respaldo').style.display = 'block';
        }
    </script>
</body>
</html>`;

export const rutas_docs = new Router();

rutas_docs.get('/api-docs', (req, res) => {
    res.type('html').send(paginaSwagger);
});

rutas_docs.get('/api/openapi.yaml', (req, res) => {
    try {
        const contenido = readFileSync(RUTA_OPENAPI, 'utf8');
        res.type('application/yaml').send(contenido);
    } catch (error) {
        console.error('No se pudo leer el contrato OpenAPI:', error);
        res.status(500).json(error_internal('No se pudo leer el contrato OpenAPI'));
    }
});
