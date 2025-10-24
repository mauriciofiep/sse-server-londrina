# SSE Server - Londrina Iluminação

Servidor dedicado para **Server-Sent Events (SSE)** do sistema de Londrina Iluminação.

Este é um servidor Node.js minimalista criado para validar se SSE funciona corretamente via HTTPS com Nginx Ingress no Kubernetes.

## 🎯 Objetivo

Validar se o problema de SSE com HTTPS é causado por:
- Nginx Ingress bufferando requisições
- Configuração do Next.js
- Outras limitações da infraestrutura

## 🏗️ Arquitetura

```
Frontend Next.js (porta 3000)
        ↓
EventSource → https://sse.dominio.com/api/notifications/stream
        ↓
Nginx Ingress (configurado para não bufferizar)
        ↓
SSE Server Node.js (porta 5000 produção / 4000 local)
```

## 📋 Funcionalidades

### Endpoints

#### `GET /health`
Health check do servidor

**Resposta:**
```json
{
  "status": "ok",
  "service": "sse-server",
  "clients": 3,
  "uptime": 12345.67,
  "timestamp": "2024-10-24T12:00:00.000Z"
}
```

#### `GET /api/notifications/stream`
Stream SSE para clientes conectados (compatível com Next.js)

**Headers necessários:**
- `Authorization: Bearer <token>` OU
- `Cookie: token=<token>`

**Eventos enviados:**
- `connected` - Quando cliente conecta
- `heartbeat` - A cada 30 segundos (mantém conexão viva)
- `new-alert` - Novo alerta criado
- `update-alert` - Alerta atualizado
- Outros eventos customizados

#### `POST /api/notifications/notify`
Enviar eventos para clientes conectados (compatível com Next.js)

**Headers necessários:**
- `X-API-Key: <INTERNAL_API_KEY>`

**Body:**
```json
{
  "type": "new-alert",
  "data": {
    "id": 123,
    "message": "Alerta crítico"
  },
  "targetUsers": ["sessionId1", "sessionId2"]  // opcional
}
```

## 🚀 Desenvolvimento Local

### Pré-requisitos
- Node.js >= 20.0.0
- npm

### Instalação

```bash
# Instalar dependências
npm install

# Copiar .env.example para .env
cp .env.example .env
```

### Executar

```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

O servidor estará disponível em `http://localhost:4000`

### Testar Conexão SSE

```bash
# Terminal 1 - Iniciar servidor
npm start

# Terminal 2 - Conectar ao SSE (endpoints compatíveis com Next.js)
curl -N -H "Authorization: Bearer seu_token_aqui" http://localhost:4000/api/notifications/stream

# Terminal 3 - Enviar evento de teste
curl -X POST http://localhost:4000/api/notifications/notify \
  -H "Content-Type: application/json" \
  -H "X-API-Key: sua_api_key_aqui" \
  -d '{"type":"new-alert","data":{"id":1,"message":"Teste"}}'
```

## 🐳 Docker

### Build

```bash
docker build -t sse-server:latest .
```

### Run (Local)

```bash
docker run -p 4000:5000 \
  -e PORT=5000 \
  -e NODE_ENV=production \
  -e CORS_ORIGIN=https://app.exemplo.com \
  -e INTERNAL_API_KEY=sua_chave_api \
  sse-server:latest
```

**Nota:** Container usa porta 5000 internamente, mapeada para 4000 externamente

## ☸️ Kubernetes / GitLab

### Configuração de Porta

- **Desenvolvimento local:** Porta 4000 (configurável via `.env`)
- **GitLab/Kubernetes:** Porta 5000 (padrão fixo do GitLab)

O servidor lê a variável `PORT` e se adapta automaticamente.

### Configuração do Ingress

**⚠️ CRÍTICO:** Para SSE funcionar com HTTPS, o Nginx Ingress **DEVE** ter buffering desabilitado.

**Pedir ao DevOps para adicionar estas anotações no Ingress:**

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: sse-ingress
  annotations:
    # ⚠️ CRÍTICO: Desabilitar buffering para SSE
    nginx.ingress.kubernetes.io/proxy-buffering: "off"
    nginx.ingress.kubernetes.io/proxy-cache: "off"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "3600"

    # Certificado SSL (opcional, se usar cert-manager)
    cert-manager.io/cluster-issuer: "letsencrypt-prod"

spec:
  tls:
  - hosts:
    - sse.app.exemplo.com
    secretName: sse-tls
  rules:
  - host: sse.app.exemplo.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: sse-server
            port:
              number: 5000
```

**Sem essas anotações, SSE NÃO funcionará via HTTPS!**

## 📊 Logs

O servidor emite logs detalhados para facilitar debug:

```
[SSE] 🔌 Nova conexão recebida
[SSE] 🔑 Session ID: a1b2c3d4e5f6...
[SSE] ✅ Cliente adicionado. Total: 1
```

## 🤝 Integração com Frontend

### Endpoints Compatíveis com Next.js

Os endpoints mantêm a mesma estrutura do Next.js para facilitar migração:

| Next.js (Antes) | SSE Server (Depois) |
|-----------------|---------------------|
| `https://app.exemplo.com/api/notifications/stream` | `https://sse.exemplo.com/api/notifications/stream` |
| `https://app.exemplo.com/api/notifications/notify` | `https://sse.exemplo.com/api/notifications/notify` |

**Apenas muda o domínio, os paths são idênticos!**

### Conectar ao SSE

```typescript
// Frontend: conectar ao SSE Server (compatível com código existente)
const eventSource = new EventSource('/api/notifications/stream', {
  withCredentials: true  // Envia cookies (token)
});

eventSource.addEventListener('new-alert', (e) => {
  const event = JSON.parse(e.data);
  console.log('Novo alerta:', event.data);
});
```

### Enviar Eventos (Backend)

```typescript
// Backend ou Next.js API Route
await fetch('https://sse.exemplo.com/api/notifications/notify', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': process.env.INTERNAL_API_KEY
  },
  body: JSON.stringify({
    type: 'new-alert',
    data: { id: 123, message: 'Alerta crítico' }
  })
});
```

## 📝 Estrutura do Projeto

```
.
├── src/
│   └── index.js          # Servidor SSE (único arquivo - 240 linhas)
├── .gitlab/
│   ├── .gitlab-ci.yml    # Pipeline CI/CD
│   └── auto-deploy-values.yaml  # Config K8s
├── .local_config/        # Documentação técnica
├── .vscode/              # Settings VSCode
├── Dockerfile            # Imagem Docker (27 linhas - minimalista)
├── package.json          # Apenas 3 dependências!
├── .env.example          # Template variáveis
└── README.md             # Este arquivo
```

### Dependências Mínimas

**Produção (3):**
- `express` - Framework web
- `cors` - Middleware CORS
- `dotenv` - Carrega variáveis .env

**Desenvolvimento (4):**
- `eslint` + plugins - Linting
- `prettier` - Formatação

**Total: 7 dependências** (vs ~87 do Next.js anterior)

## 🎯 Próximos Passos

Após validar que SSE funciona com este servidor:

1. ✅ Se funcionar → O problema é do Next.js ou configuração anterior
2. ❌ Se não funcionar → O problema é do Nginx Ingress/Kubernetes
