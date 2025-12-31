import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { cors } from 'hono/cors';
import { salesGroupPneubrasRoutes } from './routes/sales-group-pneubras.routes';
import dotenv from 'dotenv';

dotenv.config();

const app = new Hono();

// Middleware de Log
app.use('*', logger());

// Configuração do CORS
app.use('/*', cors({
  origin: '*', // Em produção, altere para o domínio do seu front-end (ex: 'http://localhost:5173')
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// Tratamento de Erro Personalizado (404 Not Found)
app.notFound((c) => {
  return c.json({
    success: false,
    message: `Rota não encontrada: ${c.req.path}`,
    hint: 'Verifique se a URL e o método HTTP estão corretos.'
  }, 404);
});

// Tratamento de Erro Global (500 Internal Server Error)
app.onError((err, c) => {
  console.error('Erro não tratado:', err);
  return c.json({
    success: false,
    message: 'Ocorreu um erro interno no servidor.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  }, 500);
});

// Rota base
app.get('/', (c) => c.text('API Oracle Dashboard rodando! 🚀'));

// Registra as rotas
app.route('/api/sales-group-pneubras', salesGroupPneubrasRoutes);

const port = Number(process.env.PORT) || 3001;

console.log(`Servidor tentando iniciar na porta ${port}...`);

try {
  serve({
    fetch: app.fetch,
    port
  }, (info) => {
    console.log(`Servidor rodando na porta ${info.port}`);
  });
} catch (e) {
  console.error('Erro ao iniciar servidor:', e);
}
