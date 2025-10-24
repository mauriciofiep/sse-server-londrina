// Carregar variáveis de ambiente do .env
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 4000;

// Armazenar clientes conectados: Map<sessionId, response>
const clients = new Map();

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  }),
);
app.use(express.json());

/**
 * Gera um ID de sessão único baseado no token
 */
function generateSessionId(token) {
  return crypto.createHash('md5').update(token.trim()).digest('hex').substring(0, 16);
}

/**
 * Envia evento SSE para um cliente específico
 */
function sendEventToClient(res, event) {
  try {
    const sseData = `event: ${event.type}\ndata: ${JSON.stringify(event)}\nid: ${Date.now()}\n\n`;
    res.write(sseData);
    return true;
  } catch (error) {
    console.error('[SSE] Erro ao enviar evento:', error);
    return false;
  }
}

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'sse-server',
    clients: clients.size,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * SSE Stream Endpoint
 * GET /api/notifications/stream
 *
 * Mantém mesmo endpoint do Next.js para compatibilidade
 */
app.get('/api/notifications/stream', (req, res) => {
  console.log('[SSE] 🔌 Nova conexão recebida');

  // Validar autenticação (token via cookie ou header)
  const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    console.log('[SSE] ❌ Token não encontrado');
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Gerar session ID estável baseado no token
  const sessionId = generateSessionId(token);
  const sessionIdPreview = sessionId.substring(0, 12) + '...';

  console.log(`[SSE] 🔑 Session ID: ${sessionIdPreview}`);
  console.log(`[SSE] 📊 Clientes conectados: ${clients.size}`);

  // Verificar se já existe uma sessão ativa
  const existingClient = clients.get(sessionId);
  if (existingClient) {
    console.log(`[SSE] ♻️ Reconexão detectada para: ${sessionIdPreview}`);
    // Fechar conexão antiga
    try {
      existingClient.end();
    } catch (error) {
      // Ignorar erro se já estiver fechada
    }
  }

  // Configurar headers SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Desabilita buffering do Nginx
  res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  // Adicionar cliente à lista
  clients.set(sessionId, res);
  console.log(`[SSE] ✅ Cliente adicionado. Total: ${clients.size}`);

  // Enviar evento de conexão estabelecida
  sendEventToClient(res, {
    type: 'connected',
    timestamp: Date.now(),
    data: {
      message: 'Conexão estabelecida',
      sessionId: sessionIdPreview,
    },
  });

  // Heartbeat para manter conexão viva (30 segundos)
  const heartbeatInterval = setInterval(() => {
    const success = sendEventToClient(res, {
      type: 'heartbeat',
      timestamp: Date.now(),
      data: { message: 'ping' },
    });

    if (!success) {
      clearInterval(heartbeatInterval);
    }
  }, 30000);

  // Cleanup ao fechar conexão
  req.on('close', () => {
    clearInterval(heartbeatInterval);
    clients.delete(sessionId);
    console.log(`[SSE] 🔌 Conexão fechada: ${sessionIdPreview}. Restantes: ${clients.size}`);
  });
});

/**
 * Endpoint para enviar eventos para clientes conectados
 * POST /api/notifications/notify
 *
 * Mantém padrão de rotas compatível com Next.js
 *
 * Body:
 * {
 *   "type": "new-alert",
 *   "data": { ... },
 *   "targetUsers": ["sessionId1", "sessionId2"] // opcional
 * }
 */
app.post('/api/notifications/notify', (req, res) => {
  // Validar API key
  const apiKey = req.headers['x-api-key'];
  if (apiKey !== process.env.INTERNAL_API_KEY) {
    console.log('[SSE] ❌ API key inválida');
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { type, data, targetUsers } = req.body;

  if (!type) {
    return res.status(400).json({ error: 'Event type is required' });
  }

  const event = {
    type,
    data: data || {},
    timestamp: Date.now(),
  };

  let sent = 0;
  let failed = 0;

  console.log(
    `[SSE] 📤 Enviando evento '${type}' para ${targetUsers ? 'usuários específicos' : 'todos'}`,
  );

  clients.forEach((client, sessionId) => {
    // Se targetUsers especificado, filtrar
    if (targetUsers && !targetUsers.includes(sessionId)) {
      return;
    }

    const success = sendEventToClient(client, event);
    if (success) {
      sent++;
    } else {
      failed++;
      clients.delete(sessionId); // Remover cliente com erro
    }
  });

  console.log(`[SSE] ✅ Evento enviado: ${sent} sucesso, ${failed} falhas`);

  res.json({
    sent,
    failed,
    total: clients.size,
  });
});

/**
 * OPTIONS handler para CORS preflight
 */
app.options('*', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
  res.status(204).end();
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║           SSE Server - Londrina Iluminação               ║
╚═══════════════════════════════════════════════════════════╝

🚀 Servidor rodando na porta ${PORT}
🌍 Ambiente: ${process.env.NODE_ENV || 'development'}
📡 CORS Origin: ${process.env.CORS_ORIGIN || '*'}
🔑 API Key configurada: ${process.env.INTERNAL_API_KEY ? '✅' : '❌'}

Endpoints disponíveis:
  - GET  /health                      - Health check
  - GET  /api/notifications/stream    - SSE stream (requer autenticação)
  - POST /api/notifications/notify    - Enviar eventos (requer API key)

`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[SSE] 🛑 SIGTERM recebido. Fechando conexões...');
  clients.forEach((client, sessionId) => {
    try {
      client.end();
    } catch (error) {
      // Ignorar erros
    }
  });
  clients.clear();
  process.exit(0);
});
