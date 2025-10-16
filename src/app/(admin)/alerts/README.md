# Sistema de Alertas - Módulo de Gerenciamento

## Visão Geral

O módulo de **Alertas** é responsável por monitorar, notificar e gerenciar alertas de possíveis furtos ou anomalias detectadas nos pontos de iluminação pública. O sistema oferece notificações em tempo real, visualização detalhada com integração ao mapa GeoServer e fluxo de análise para classificação dos alertas.

## Índice

- [Estrutura de Arquivos](#estrutura-de-arquivos)
- [Arquitetura e Fluxo de Dados](#arquitetura-e-fluxo-de-dados)
- [Componentes Principais](#componentes-principais)
- [Contextos e Estado Global](#contextos-e-estado-global)
- [Server Actions](#server-actions)
- [Tipos e Interfaces](#tipos-e-interfaces)
- [Integração com Mapa](#integração-com-mapa)
- [Permissões](#permissões)
- [Configuração](#configuração)
- [Fluxos de Uso](#fluxos-de-uso)

---

## Estrutura de Arquivos

```
src/app/(admin)/alerts/
├── page.tsx                          # Página de listagem com filtros e paginação
├── [id]/
│   ├── layout.tsx                    # Layout com AlertPageProvider
│   └── page.tsx                      # Página de detalhes do alerta
├── components/
│   ├── alert-form.tsx                # Formulário de visualização/análise
│   ├── notification-bell.tsx         # Sino de notificações no header
│   ├── critical-alert-modal.tsx      # Modal de alerta crítico
│   └── critical-alert-manager.tsx    # Gerenciador de modais críticos (SSE)
├── context/
│   ├── NotificationContext.tsx       # Gerenciamento de notificações (SSE + refresh)
│   └── AlertPageContext.tsx          # Gerenciamento de alerta individual
└── helpers/
    └── select-options.ts             # Opções para selects de status
```

**Arquivos Complementares:**

**Actions e Interfaces:**

- `src/app/actions/alerts.tsx` - Server Actions para comunicação com API
- `src/interfaces/alerts.ts` - TypeScript interfaces
- `src/constants/alert.ts` - Constantes e enums de status
- `src/constants/map.ts` - Tipos de features do mapa

**SSE Infrastructure:**

- `src/lib/event-bus.ts` - Event Bus (Pub/Sub) para broadcasting de eventos
- `src/lib/notification-events.ts` - Helpers para publicar eventos SSE
- `src/app/api/notifications/stream/route.ts` - Endpoint SSE (GET)
- `src/app/api/notifications/notify/route.ts` - Endpoint para receber notificações do Laravel (POST)
- `src/hooks/useSSE.ts` - Hook React para gerenciar conexão SSE

---

## Arquitetura e Fluxo de Dados

### Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                    Admin Layout                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           NotificationProvider                        │  │
│  │  • Conexão SSE em tempo real                         │  │
│  │  • useSSE('/api/notifications/stream')               │  │
│  │  • Refresh automático ao receber evento SSE          │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │              Header                             │  │  │
│  │  │  ┌──────────────────────────────────────────┐   │  │  │
│  │  │  │      NotificationBell                    │   │  │  │
│  │  │  │  • Exibe últimos 5 alertas             │   │  │  │
│  │  │  │  • Badge com contagem não verificados  │   │  │  │
│  │  │  │  • Auto-refresh ao abrir dropdown      │   │  │  │
│  │  │  └──────────────────────────────────────────┘   │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  │                                                       │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │      CriticalAlertManager                       │  │  │
│  │  │  • Escuta eventos SSE de novos alertas         │  │  │
│  │  │  • Abre modal automaticamente (status=1)       │  │  │
│  │  │  └─> CriticalAlertModal (visual only)          │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              Rotas de Alertas                         │  │
│  │                                                       │  │
│  │  /alerts                                             │  │
│  │  ├─ Listagem com filtros                            │  │
│  │  ├─ Paginação                                        │  │
│  │  └─ DataTable                                        │  │
│  │                                                       │  │
│  │  /alerts/[id]                                        │  │
│  │  ├─ AlertPageProvider                               │  │
│  │  ├─ AlertForm (modo completo)                       │  │
│  │  ├─ GeoServerMap com CQL filter                     │  │
│  │  └─ Botões de análise                               │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    Mapa (GeoServerMap)                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  User clica em ponto de alerta                       │  │
│  │       ↓                                               │  │
│  │  ModalAlert abre                                      │  │
│  │       ↓                                               │  │
│  │  AlertForm (modo map view)                           │  │
│  │  • Informações básicas                               │  │
│  │  • Tabela de pontos                                  │  │
│  │  • Sem botões de ação                                │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   Backend API (Laravel)                     │
│                                                             │
│  GET    /api/alerts              → Listar com filtros      │
│  GET    /api/alerts/{id}         → Detalhes do alerta      │
│  PATCH  /api/alerts/{id}/analysis → Atualizar status       │
└─────────────────────────────────────────────────────────────┘
```

### Fluxo de Notificações em Tempo Real (SSE)

```
┌────────────────────────────────────────────────────────────────┐
│                     Backend Laravel                            │
│                                                                │
│  1. Novo alerta criado (status=1)                             │
│  2. Laravel envia POST /api/notifications/notify              │
│     Headers: x-api-key: INTERNAL_API_KEY                      │
│     Body: { type: 'new-alert', data: AlertProps }             │
│         ↓                                                      │
└────────────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────────────┐
│              Frontend Next.js - Event Bus                      │
│                                                                │
│  3. POST /api/notifications/notify recebe notificação         │
│  4. publishNewAlert(data) → Event Bus                          │
│  5. Event Bus broadcast para todos os clientes SSE conectados  │
│         ↓                                                      │
└────────────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────────────┐
│              Clientes SSE (Usuários Conectados)                │
│                                                                │
│  6. EventSource recebe evento via SSE stream                   │
│  7. useSSE hook atualiza lastEvent                             │
│         ↓                                                      │
│  ┌──────────────────────────────────────────────────────┐     │
│  │  A) NotificationContext                              │     │
│  │     • Detecta lastEvent.type === 'new-alert'         │     │
│  │     • Dispara fetchNotifications() → GET /api/alerts │     │
│  │     • Atualiza lista (últimos 5 alertas)             │     │
│  │     • NotificationBell atualiza badge                │     │
│  └──────────────────────────────────────────────────────┘     │
│         ↓                                                      │
│  ┌──────────────────────────────────────────────────────┐     │
│  │  B) CriticalAlertManager                             │     │
│  │     • Detecta lastEvent.type === 'new-alert'         │     │
│  │     • Se alert.status === 1 (crítico)                │     │
│  │     • Abre CriticalAlertModal automaticamente        │     │
│  │     • Usuário vê alerta instantaneamente             │     │
│  └──────────────────────────────────────────────────────┘     │
└────────────────────────────────────────────────────────────────┘
```

**Benefícios do SSE:**

- ⚡ Notificações instantâneas (< 1s de latência)
- 🔄 Reconexão automática em caso de falha
- 📉 Menor consumo de recursos vs polling
- 🎯 Broadcast para múltiplos usuários simultaneamente

---

## Componentes Principais

### 1. NotificationBell (`notification-bell.tsx`)

**Localização:** Header (visível em todas as páginas admin)

**Responsabilidades:**

- Exibir sino de notificações com badge de contagem
- Mostrar dropdown com últimos 5 alertas (status=1)
- Indicar visualmente alertas não verificados
- **Auto-refresh:** Atualiza lista automaticamente ao abrir dropdown
- Navegar para detalhes do alerta

**Props:** Nenhuma (consome `NotificationContext`)

**Permissões Requeridas:**

- `view_alert` - Para visualizar o sino e acessar alertas

**Comportamento:**

1. Consome `notifications`, `loading` de `useNotifications()`
2. Quando dropdown abre (`handleOpenChange`): dispara `refreshNotifications()`
3. Exibe loading state enquanto busca dados
4. Mostra badge vermelho com contagem se houver alertas (status=1)
5. Animação de ping chama atenção para novos alertas

**Estados Visuais:**

```tsx
// Sem alertas: sino cinza
<BellRing className="w-4 h-4 text-primary" />

// Com alertas não verificados: sino vermelho + ping + badge
<BellRing className="w-4 h-4 text-red-500" />
<span className="absolute ... animate-ping bg-red-500" />
<span className="absolute ... bg-red-500">{unreadCount}</span>
```

**Exemplo de Uso:**

```tsx
// Renderizado automaticamente no Header dentro de NotificationProvider
<NotificationProvider>
  <Header>
    <NotificationBell />
  </Header>
</NotificationProvider>
```

---

### 2. CriticalAlertModal (`critical-alert-modal.tsx`)

**Localização:** Renderizado por `CriticalAlertManager` (overlay global)

**Responsabilidades:**

- Exibir modal visual para alertas críticos (status=1)
- Mostrar informações básicas do alerta
- Permitir fechar ou navegar para detalhes

**Props:**

```typescript
interface CriticalAlertModalProps {
  alert: AlertProps | null; // Dados do alerta crítico
  open: boolean; // Controle de abertura
  onClose: () => void; // Callback para fechar
}
```

**UI Components:**

- Ícone de alerta (AlertTriangle) vermelho em círculo
- Título: "Novo Alerta Crítico"
- Descrição: "Um novo alerta foi registrado no sistema"
- Caixa amarela de atenção com texto de ação imediata
- Botões:
  - **Fechar** (outline) → Fecha modal
  - **Ver Detalhes** (vermelho) → Navega para `/alerts/{id}`

**Comportamento:**

- Modal controlado por props `open` e `onClose`
- Não reproduz som (removido)
- Usa Shadcn/ui Dialog component
- Botão X no canto superior direito para fechar

**Exemplo de Uso:**

```tsx
<CriticalAlertModal alert={criticalAlert} open={modalOpen} onClose={() => setModalOpen(false)} />
```

---

### 3. CriticalAlertManager (`critical-alert-manager.tsx`)

**Localização:** Renderizado no Admin Layout (dentro de `NotificationProvider`)

**Responsabilidades:**

- **Escutar eventos SSE** de novos alertas em tempo real
- Abrir `CriticalAlertModal` automaticamente quando alerta crítico (status=1) é recebido
- Garantir que o mesmo alerta não seja exibido múltiplas vezes

**Implementação:**

```typescript
export const CriticalAlertManager = () => {
  const [criticalAlert, setCriticalAlert] = useState<AlertProps | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const shownAlertIdsRef = useRef<Set<number>>(new Set());

  // Conectar ao SSE stream
  const { lastEvent } = useSSE('/api/notifications/stream');

  useEffect(() => {
    if (lastEvent && lastEvent.type === NotificationEventType.NEW_ALERT) {
      const newAlert = lastEvent.data as AlertProps;

      // Só exibe se for crítico (status=1) e ainda não foi exibido
      if (newAlert.status === 1 && !shownAlertIdsRef.current.has(newAlert.id)) {
        setCriticalAlert(newAlert);
        setModalOpen(true);
        shownAlertIdsRef.current.add(newAlert.id);
      }
    }
  }, [lastEvent]);

  return (
    <CriticalAlertModal
      alert={criticalAlert}
      open={modalOpen}
      onClose={() => setModalOpen(false)}
    />
  );
};
```

**Fluxo:**

```
1. Laravel cria alerta (status=1) → POST /api/notifications/notify
2. Event Bus → broadcast via SSE
3. CriticalAlertManager recebe evento via useSSE
4. Valida: status === 1 && não foi exibido antes
5. Abre CriticalAlertModal automaticamente
6. Usuário vê modal instantaneamente (< 1s)
```

**Características:**

- ✅ Apenas alertas críticos (status=1)
- ✅ Não exibe alertas já mostrados (via Set em memória)
- ✅ Funciona em tempo real via SSE
- ✅ Não abre modal ao entrar no sistema ou recarregar página
- ✅ Modal independente do NotificationBell

**Exemplo de Integração:**

```tsx
// src/app/(admin)/layout.tsx
<NotificationProvider>
  <Header user={user} />
  <CriticalAlertManager /> {/* Adicionar aqui */}
  <main>{children}</main>
</NotificationProvider>
```

---

### 4. AlertForm (`alert-form.tsx`)

**Responsabilidades:**

- Exibir informações detalhadas do alerta
- Renderizar mapa GeoServer com pontos relacionados
- Permitir análise e classificação do alerta
- Mostrar tabela de pontos IP associados

**Props:**

```typescript
interface AlertFormProps {
  alert: AlertProps; // Dados do alerta
  isMapView?: boolean; // Modo de visualização (padrão: false)
}
```

**Modos de Operação:**

#### Modo Completo (`isMapView = false`)

- Mapa GeoServer com CQL filter: `id_alert = {alert.id}`
- Botões de ação para classificar alerta:
  - **Falso Positivo** → Status 4
  - **Furto Não Mitigado** → Status 3
  - **Furto Mitigado** → Status 2
- Tabela completa com todos os pontos
- Botão "Voltar" para `/alerts`

#### Modo Map View (`isMapView = true`)

- Sem mapa (já está no contexto do mapa)
- Sem botões de ação
- Apenas informações e tabela de pontos
- Usado em `ModalAlert` no mapa

**Permissões Requeridas:**

- `register_theft_analysis` - Para exibir botões de ação

**Exemplo de Uso:**

```tsx
// Modo completo (página de detalhes)
<AlertForm alert={alert} />

// Modo map view (modal no mapa)
<AlertForm alert={alert} isMapView={true} />
```

---

### 3. Página de Listagem (`page.tsx`)

**Localização:** `/alerts`

**Responsabilidades:**

- Listar alertas com paginação
- Filtros: busca, status, data inicial/final
- DataTable com ações (visualizar)
- Loading states com useTransition

**Filtros Disponíveis:**

```typescript
interface FilterState {
  search: string; // Busca por endereço/etiqueta
  status: string; // Status do alerta (1-4 ou 'all')
  start_date: string; // Data inicial (YYYY-MM-DD)
  end_date: string; // Data final (YYYY-MM-DD)
  page: number; // Página atual
  per_page: number; // Itens por página
}
```

**Colunas da Tabela:**

- Data e hora do registro
- ID do alerta
- Endereço do primeiro ponto IP
- Status (Badge colorido)
- Ações (ícone de visualização)

**Estados de Status:**
| Status | Label | Cor do Badge |
|--------|-------|--------------|
| 1 | Não verificado | Secondary (cinza) |
| 2 | Furto mitigado | Primary (azul) |
| 3 | Furto não mitigado | Danger (vermelho) |
| 4 | Falso positivo | Warning (amarelo) |

---

### 4. Página de Detalhes (`[id]/page.tsx`)

**Localização:** `/alerts/[id]`

**Responsabilidades:**

- Carregar dados do alerta pelo ID
- Renderizar AlertForm em modo completo
- Gerenciar loading e error states

**Layout:** Encapsulado por `AlertPageProvider`

---

## Contextos e Estado Global

### NotificationContext

**Arquivo:** `context/NotificationContext.tsx`

**Responsabilidade:** Gerenciar lista de notificações usando SSE + refresh manual

**Arquitetura (SSE):**

```typescript
// 1. Conecta ao SSE stream via useSSE hook
const { status: sseStatus, lastEvent, error: sseError } = useSSE('/api/notifications/stream');

// 2. Busca inicial (apenas no mount)
useEffect(() => {
  fetchNotifications();
}, []);

// 3. Refresh automático quando recebe evento SSE
useEffect(() => {
  if (lastEvent && lastEvent.type === NotificationEventType.NEW_ALERT) {
    console.log('[NotificationContext] Novo alerta recebido via SSE');
    fetchNotifications(); // Busca dados atualizados da API
  }
}, [lastEvent]);
```

**Fluxo de Dados:**

```
1. Mount → fetchNotifications() (busca inicial)
2. SSE recebe evento → fetchNotifications() (refresh automático)
3. User clica em NotificationBell → refreshNotifications() (refresh manual)
```

**Filtros da busca:**

```typescript
const filters = {
  status: Status.ACTIVE, // Status = 1 (não verificado)
  per_page: 5, // Máximo 5 alertas
};
```

**Hook Exposto:**

```typescript
const {
  notifications, // AlertProps[] - Lista de alertas
  loading, // boolean - Estado de carregamento
  error, // string | null - Mensagem de erro
  refreshNotifications, // () => void - Forçar atualização
  sseStatus, // SSEStatus - Status da conexão SSE
} = useNotifications();
```

**Valores de sseStatus:**

- `'connecting'` - Conectando ao stream SSE
- `'connected'` - Conexão ativa
- `'disconnected'` - Sem conexão (SSE desabilitado ou erro)
- `'error'` - Erro na conexão

**Exemplo de Uso:**

```tsx
function MyComponent() {
  const { notifications, loading, refreshNotifications, sseStatus } = useNotifications();

  if (loading) return <Skeleton />;

  return (
    <div>
      <div>Status SSE: {sseStatus}</div>
      <Button onClick={refreshNotifications}>Atualizar</Button>
      {notifications.map((alert) => (
        <AlertItem key={alert.id} alert={alert} />
      ))}
    </div>
  );
}
```

**Diferença vs Polling:**
| Aspecto | Polling (Antigo) | SSE (Atual) |
|---------|------------------|-------------|
| Latência | ~30s | < 1s |
| Requisições | 1 a cada 30s | 1 inicial + refresh sob demanda |
| Conexões | HTTP curtas | HTTP long-lived |
| Consumo | Alto (polling constante) | Baixo (eventos apenas quando necessário) |
| Tempo real | ❌ Não | ✅ Sim |

---

### AlertPageContext

**Arquivo:** `context/AlertPageContext.tsx`

**Responsabilidade:** Gerenciar dados de um alerta específico

**Inicialização:**

```tsx
// Layout da rota [id]
<AlertPageProvider id={params.id}>{children}</AlertPageProvider>
```

**Hook Exposto:**

```typescript
const {
  alert, // AlertProps | null - Dados do alerta
  loading, // boolean - Estado de carregamento
  error, // string | null - Mensagem de erro
  refreshAlert, // () => void - Recarregar alerta
  setData, // (alert: AlertProps) => void - Atualizar manualmente
} = useAlertPage();
```

**Exemplo de Uso:**

```tsx
function AlertDetails() {
  const { alert, loading, refreshAlert } = useAlertPage();

  if (loading) return <Loader />;
  if (!alert) return <NotFound />;

  return (
    <div>
      <Button onClick={refreshAlert}>Recarregar</Button>
      <AlertForm alert={alert} />
    </div>
  );
}
```

---

## Server Actions

**Arquivo:** `src/app/actions/alerts.tsx`

### 1. getAlertsAction

**Descrição:** Lista alertas com filtros e paginação

**Assinatura:**

```typescript
async function getAlertsAction(
  params: AlertFiltersProps = {},
): Promise<DefaultResponse<AlertProps[]>>;
```

**Parâmetros:**

```typescript
interface AlertFiltersProps {
  search?: string; // Busca em endereço/etiqueta
  status?: string; // Status do alerta (1-4)
  start_date?: string; // Data inicial (YYYY-MM-DD)
  end_date?: string; // Data final (YYYY-MM-DD)
  page?: number; // Página (padrão: 1)
  per_page?: number; // Itens por página (padrão: 10)
}
```

**Endpoint:** `GET /api/alerts`

**Exemplo de Uso:**

```typescript
// Buscar alertas não verificados
const response = await getAlertsAction({
  status: AlertType.UNVERIFIED,
  per_page: 5,
});

if (response.success) {
  console.log(response.data); // AlertProps[]
  console.log(response.meta); // PaginationMeta
  console.log(response.links); // PaginationLinks
}
```

---

### 2. showAlertAction

**Descrição:** Busca detalhes de um alerta específico

**Assinatura:**

```typescript
async function showAlertAction(id: number): Promise<DefaultResponse<AlertProps>>;
```

**Endpoint:** `GET /api/alerts/{id}`

**Exemplo de Uso:**

```typescript
const response = await showAlertAction(123);

if (response.success) {
  const alert = response.data;
  console.log(alert.id);
  console.log(alert.status);
  console.log(alert.public_lighting_point);
}
```

---

### 3. updateAlertStatusAction

**Descrição:** Atualiza o status do alerta (análise)

**Assinatura:**

```typescript
async function updateAlertStatusAction(
  id: number,
  payload: { status: number },
): Promise<DefaultResponse<AlertProps>>;
```

**Endpoint:** `PATCH /api/alerts/{id}/analysis`

**Payload:**

```typescript
{
  status: 2 | 3 | 4; // 2=Mitigado, 3=Não mitigado, 4=Falso positivo
}
```

**Exemplo de Uso:**

```typescript
// Marcar como furto mitigado
const response = await updateAlertStatusAction(123, {
  status: AlertType.CONFIRMED_AND_MITIGATED_THEFT,
});

if (response.success) {
  showSuccess('Alerta atualizado com sucesso!');
  router.push('/alerts');
} else {
  showError(response.error || 'Erro ao atualizar alerta');
}
```

---

## SSE Infrastructure

Esta seção documenta a infraestrutura de Server-Sent Events (SSE) implementada para notificações em tempo real.

### 1. Event Bus (`src/lib/event-bus.ts`)

**Padrão:** Pub/Sub (Publish-Subscribe)

**Descrição:** Singleton Event Bus baseado em Node.js `EventEmitter` para broadcasting de eventos SSE para múltiplos clientes conectados.

**Implementação:**

```typescript
import { EventEmitter } from 'events';

class NotificationEventBus extends EventEmitter {
  private static instance: NotificationEventBus;

  private constructor() {
    super();
  }

  static getInstance(): NotificationEventBus {
    if (!NotificationEventBus.instance) {
      NotificationEventBus.instance = new NotificationEventBus();
    }
    return NotificationEventBus.instance;
  }

  publish(event: NotificationEvent): void {
    this.emit(event.type, event);
  }

  subscribe(
    eventType: NotificationEventType,
    listener: (event: NotificationEvent) => void,
  ): () => void {
    this.on(eventType, listener);
    return () => this.off(eventType, listener);
  }
}

export const eventBus = NotificationEventBus.getInstance();
```

**Uso:**

- **Publish:** Laravel → POST `/api/notifications/notify` → `eventBus.publish(event)`
- **Subscribe:** Clientes SSE conectados recebem eventos via `eventBus.subscribe()`

---

### 2. Notification Events (`src/lib/notification-events.ts`)

**Descrição:** Helper functions para publicar eventos no Event Bus.

**Tipos de Eventos:**

```typescript
export enum NotificationEventType {
  NEW_ALERT = 'new-alert',
  HEARTBEAT = 'heartbeat',
}

export interface NotificationEvent {
  type: NotificationEventType;
  timestamp: number;
  data?: AlertProps;
}
```

**Funções:**

```typescript
// Publicar novo alerta
export function publishNewAlert(alert: AlertProps): void {
  const event: NotificationEvent = {
    type: NotificationEventType.NEW_ALERT,
    timestamp: Date.now(),
    data: alert,
  };
  eventBus.publish(event);
}

// Publicar heartbeat (keep-alive)
export function publishHeartbeat(): void {
  const event: NotificationEvent = {
    type: NotificationEventType.HEARTBEAT,
    timestamp: Date.now(),
  };
  eventBus.publish(event);
}
```

---

### 3. POST Endpoint - Notify (`src/app/api/notifications/notify/route.ts`)

**Descrição:** Recebe notificações do Laravel backend e publica no Event Bus.

**Método:** `POST`
**URL:** `/api/notifications/notify`
**Autenticação:** API Key (Header: `x-api-key`)

**Request:**

```typescript
// Headers
{
  'x-api-key': process.env.INTERNAL_API_KEY,
  'Content-Type': 'application/json'
}

// Body
{
  type: 'new-alert',
  data: {
    id: 123,
    status: 1,
    date_time_registration: '2025-10-16T10:30:00Z',
    public_lighting_point: [...]
  }
}
```

**Response:**

```json
// Success
{
  "success": true,
  "message": "Notification sent to all connected clients"
}

// Error - Unauthorized
{
  "error": "Unauthorized"
}

// Error - Invalid type
{
  "error": "Invalid notification type"
}
```

**Implementação:**

```typescript
export async function POST(request: NextRequest) {
  // 1. Verificar autenticação
  const apiKey = request.headers.get('x-api-key');
  if (!apiKey || apiKey !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Parsear body
  const body = await request.json();
  const { type, data } = body;

  // 3. Publicar no Event Bus
  if (type === 'new-alert') {
    publishNewAlert(data as AlertProps);
    return NextResponse.json({
      success: true,
      message: 'Notification sent to all connected clients',
    });
  }

  return NextResponse.json({ error: 'Invalid notification type' }, { status: 400 });
}
```

**Exemplo cURL (Laravel):**

```bash
curl -X POST http://localhost:3000/api/notifications/notify \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-internal-api-key" \
  -d '{
    "type": "new-alert",
    "data": {
      "id": 123,
      "status": 1,
      "date_time_registration": "2025-10-16T10:30:00Z",
      "public_lighting_point": []
    }
  }'
```

---

### 4. GET Endpoint - SSE Stream (`src/app/api/notifications/stream/route.ts`)

**Descrição:** Endpoint SSE que mantém conexão persistente com clientes e envia eventos em tempo real.

**Método:** `GET`
**URL:** `/api/notifications/stream`
**Autenticação:** Cookie (`token`)

**Headers de Resposta:**

```
Content-Type: text/event-stream
Cache-Control: no-cache, no-transform
Connection: keep-alive
X-Accel-Buffering: no
```

**Formato SSE:**

```
event: new-alert
data: {"type":"new-alert","timestamp":1697456789,"data":{...}}

event: heartbeat
data: {"type":"heartbeat","timestamp":1697456790}
```

**Implementação:**

```typescript
export async function GET(request: NextRequest) {
  // 1. Verificar autenticação
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) {
    return new Response('Unauthorized', { status: 401 });
  }

  const encoder = new TextEncoder();

  // 2. Criar ReadableStream
  const stream = new ReadableStream({
    start(controller) {
      // Helper para enviar eventos
      const sendEvent = (event: NotificationEvent) => {
        const sseData = `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
        controller.enqueue(encoder.encode(sseData));
      };

      // Subscribe no Event Bus
      const unsubscribeNewAlert = eventBus.subscribe(NotificationEventType.NEW_ALERT, sendEvent);

      const unsubscribeHeartbeat = eventBus.subscribe(NotificationEventType.HEARTBEAT, sendEvent);

      // Heartbeat a cada 30s (keep-alive)
      const heartbeatInterval = setInterval(() => {
        publishHeartbeat();
      }, 30000);

      // Cleanup quando cliente desconecta
      request.signal.addEventListener('abort', () => {
        clearInterval(heartbeatInterval);
        unsubscribeNewAlert();
        unsubscribeHeartbeat();
        try {
          controller.close();
        } catch (err) {
          // Já fechado
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
```

**Características:**

- ✅ Reconexão automática (gerenciada pelo `EventSource`)
- ✅ Heartbeat a cada 30s para manter conexão viva
- ✅ Cleanup automático quando cliente desconecta
- ✅ Suporte a múltiplos clientes simultâneos

---

### 5. Hook useSSE (`src/hooks/useSSE.ts`)

**Descrição:** Custom React Hook para gerenciar conexão SSE com EventSource.

**Assinatura:**

```typescript
function useSSE(url: string, enabled?: boolean): UseSSEReturn;

interface UseSSEReturn {
  status: SSEStatus;
  lastEvent: NotificationEvent | null;
  error: string | null;
}

type SSEStatus = 'disconnected' | 'connecting' | 'connected' | 'error';
```

**Implementação:**

```typescript
export function useSSE(url: string, enabled = true): UseSSEReturn {
  const [status, setStatus] = useState<SSEStatus>('disconnected');
  const [lastEvent, setLastEvent] = useState<NotificationEvent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Verifica se SSE está habilitado
    if (!enabled || process.env.NEXT_PUBLIC_USE_SSE !== 'true') {
      setStatus('disconnected');
      return;
    }

    setStatus('connecting');

    // Criar EventSource
    const eventSource = new EventSource(url, { withCredentials: true });

    eventSource.onopen = () => {
      console.log('[useSSE] Conexão SSE estabelecida');
      setStatus('connected');
      setError(null);
    };

    // Escutar eventos específicos
    eventSource.addEventListener(NotificationEventType.NEW_ALERT, (event: MessageEvent) => {
      console.log('[useSSE] Evento recebido:', event.type);
      const data: NotificationEvent = JSON.parse(event.data);
      setLastEvent(data);
    });

    eventSource.addEventListener(NotificationEventType.HEARTBEAT, (event: MessageEvent) => {
      // Apenas mantém conexão viva
      console.log('[useSSE] Heartbeat recebido');
    });

    eventSource.onerror = (err) => {
      console.error('[useSSE] Erro na conexão SSE:', err);
      setStatus('error');
      setError('Erro na conexão SSE');
      eventSource.close();
    };

    // Cleanup
    return () => {
      console.log('[useSSE] Fechando conexão SSE');
      eventSource.close();
    };
  }, [url, enabled]);

  return { status, lastEvent, error };
}
```

**Exemplo de Uso:**

```typescript
function MyComponent() {
  const { status, lastEvent, error } = useSSE('/api/notifications/stream');

  useEffect(() => {
    if (lastEvent && lastEvent.type === NotificationEventType.NEW_ALERT) {
      console.log('Novo alerta recebido:', lastEvent.data);
      // Fazer algo com o alerta...
    }
  }, [lastEvent]);

  if (error) return <div>Erro: {error}</div>;
  if (status === 'connecting') return <div>Conectando...</div>;
  if (status === 'disconnected') return <div>Desconectado</div>;

  return <div>Conectado ao SSE ✅</div>;
}
```

---

### Fluxo Completo SSE

```
┌────────────────────────────────────────────────────────────────┐
│ 1. Cliente conecta ao sistema                                  │
│    → useSSE('/api/notifications/stream') inicia EventSource    │
│    → Conexão SSE estabelecida                                   │
│    → Status: 'connected'                                        │
└────────────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────────────┐
│ 2. Laravel cria alerta                                         │
│    → POST /api/notifications/notify                             │
│    → Headers: x-api-key: INTERNAL_API_KEY                       │
│    → Body: { type: 'new-alert', data: AlertProps }             │
└────────────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────────────┐
│ 3. Event Bus (Next.js)                                         │
│    → publishNewAlert(data)                                      │
│    → eventBus.emit('new-alert', event)                          │
│    → Broadcast para TODOS os clientes conectados               │
└────────────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────────────┐
│ 4. Clientes SSE recebem evento                                 │
│    → EventSource dispara evento 'new-alert'                     │
│    → useSSE hook atualiza lastEvent                             │
│    → lastEvent = { type: 'new-alert', data: {...} }            │
└────────────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────────────┐
│ 5. Componentes React reagem                                    │
│    → NotificationContext: fetchNotifications() (refresh lista)  │
│    → CriticalAlertManager: Abre modal se status=1              │
│    → Badge atualiza automaticamente                             │
└────────────────────────────────────────────────────────────────┘
```

---

## Tipos e Interfaces

### AlertProps

**Arquivo:** `src/interfaces/alerts.ts`

```typescript
export interface AlertProps {
  id: number;
  date_time_registration: string; // ISO 8601 datetime
  status: number; // 1-4
  status_label: string; // Label traduzido do status
  public_lighting_point: AlertPublicLightingPoint[];
}
```

### AlertPublicLightingPoint

```typescript
export interface AlertPublicLightingPoint
  extends Omit<DefaultPublicLightingPoint, 'city' | 'state'> {
  group_id: number;
  citie_id: number;
  pivot: {
    alert_id: number;
    public_lighting_point_id: number;
  };
}
```

**Campos herdados de DefaultPublicLightingPoint:**

- `id`, `tag`, `address`, `latitude`, `longitude`
- `power`, `lamp_type`, `created_at`, etc.

### AlertType (Enum)

**Arquivo:** `src/constants/alert.ts`

```typescript
export enum AlertType {
  UNVERIFIED = '1', // Não verificado
  CONFIRMED_AND_MITIGATED_THEFT = '2', // Furto mitigado
  CONFIRMED_AND_UNMITIGATED_THEFT = '3', // Furto não mitigado
  FALSE_POSITIVE = '4', // Falso positivo
}
```

### Configuração de Badges

```typescript
export const ALERT_BADGE_CASES = {
  [AlertType.UNVERIFIED]: {
    label: 'Não verificado',
    variant: 'secondary',
  },
  [AlertType.CONFIRMED_AND_MITIGATED_THEFT]: {
    label: 'Furto mitigado',
    variant: 'primary',
  },
  [AlertType.CONFIRMED_AND_UNMITIGATED_THEFT]: {
    label: 'Furto não mitigado',
    variant: 'danger',
  },
  [AlertType.FALSE_POSITIVE]: {
    label: 'Falso positivo',
    variant: 'warning',
  },
};
```

---

## Integração com Mapa

### Layer de Alertas no GeoServer

**Layer:** `vw_alert_points`
**Workspace:** `cml_londrina`
**Tipo:** Vector (WFS)

**Propriedades da Feature:**

- `id` - ID do ponto de iluminação
- `id_alert` - ID do alerta (chave de ligação)
- `geometry` - Point (lat/lng)
- Outras propriedades do ponto IP

### CQL Filter

Quando visualizando um alerta específico, o mapa filtra apenas os pontos relacionados:

```typescript
const cqlFilter = `id_alert = ${alert.id}`;

<GeoServerMap
  layers={[
    {
      name: 'vw_alert_points',
      cqlFilter: cqlFilter,
    },
  ]}
/>
```

### Click Handler no Mapa

**Arquivo:** `src/app/(admin)/map/components/modal-actions/`

```typescript
// Quando user clica em ponto no mapa
const handleFeatureClick = (feature: Feature) => {
  if (feature.type === FeatureType.ALERT) {
    const alertId = feature.properties.id_alert;
    setShowModalAlert(true);
    setSelectedAlertId(alertId);
  }
};
```

**Modal de Alerta:**

```tsx
<ModalAlert
  isOpen={showModalAlert}
  alertId={selectedAlertId}
  onClose={() => setShowModalAlert(false)}
/>
```

### Filtro de Alertas no Mapa

**Componente:** `AlertFilters.tsx`

Permite filtrar alertas no mapa por status:

```tsx
<Select value={alertFilter} onValueChange={setAlertFilter}>
  <SelectItem value="0">Todos os alertas</SelectItem>
  <SelectItem value="1">Não verificados</SelectItem>
  <SelectItem value="2">Furtos mitigados</SelectItem>
  <SelectItem value="3">Furtos não mitigados</SelectItem>
  <SelectItem value="4">Falsos positivos</SelectItem>
</Select>
```

Aplica CQL filter na camada:

```typescript
const cqlFilter = alertFilter === '0' ? undefined : `status = ${alertFilter}`;
```

---

## Permissões

O sistema de alertas utiliza as seguintes permissões:

| Permissão                 | Descrição                      | Onde é Verificada                      |
| ------------------------- | ------------------------------ | -------------------------------------- |
| `list_alert`              | Listar alertas                 | Definição de rota `/alerts`            |
| `view_alert`              | Visualizar detalhes            | `NotificationBell`, rota `/alerts/:id` |
| `register_theft_analysis` | Realizar análise/classificação | Botões de ação no `AlertForm`          |

**Verificação de Permissões:**

```tsx
import { hasPermission } from '@/misc/permissions';
import { useProfile } from '@/app/(admin)/context/ProfileContext';

function MyComponent() {
  const { profile } = useProfile();

  if (!hasPermission(profile, 'view_alert')) {
    return null;
  }

  return <AlertDetails />;
}
```

**Configuração de Rotas:**

```typescript
// src/configs/routesDefinitions.ts
{
  path: '/alerts',
  permission: 'list_alert',
  label: 'Alertas',
  icon: AlertTriangle,
},
{
  path: '/alerts/:id',
  permission: 'view_alert',
  hidden: true,
}
```

---

## Configuração

### Variáveis de Ambiente

**Arquivo:** `.env`

```env
# API Backend
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# SSE (Server-Sent Events) - IMPLEMENTADO ✅
NEXT_PUBLIC_USE_SSE=true
INTERNAL_API_KEY=your-secret-internal-api-key-here

# GeoServer
NEXT_PUBLIC_GEOSERVER_URL=https://geoserver.example.com/geoserver/workspace
```

**Descrição das Variáveis:**

| Variável                    | Descrição                                       | Valor Padrão                | Obrigatória |
| --------------------------- | ----------------------------------------------- | --------------------------- | ----------- |
| `NEXT_PUBLIC_API_URL`       | URL base da API Laravel                         | `http://localhost:8000/api` | ✅ Sim      |
| `NEXT_PUBLIC_USE_SSE`       | Habilita/desabilita SSE                         | `true`                      | ✅ Sim      |
| `INTERNAL_API_KEY`          | Chave secreta para autenticar Laravel → Next.js | -                           | ✅ Sim      |
| `NEXT_PUBLIC_GEOSERVER_URL` | URL do servidor GeoServer                       | -                           | ✅ Sim      |

**Importante - INTERNAL_API_KEY:**

- Esta chave é usada para autenticar requisições do Laravel para o Next.js
- **NUNCA** exponha esta chave publicamente
- Use um valor complexo e aleatório (ex: resultado de `openssl rand -hex 32`)
- Esta chave deve ser a MESMA no Laravel e Next.js
- Laravel deve enviar via header: `x-api-key: valor-da-chave`

**Exemplo de Geração de API Key:**

```bash
# Gerar chave segura
openssl rand -hex 32
# Resultado: a3f8b2c9d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1
```

### Configuração do GeoServer

**Arquivo:** `src/configs/config.ts`

```typescript
export const config = {
  geoserver: {
    url: process.env.NEXT_PUBLIC_GEOSERVER_URL,
    layers: {
      alertPoints: 'cml_londrina:vw_alert_points',
      // ...
    },
  },
};
```

### Rotas

**Arquivo:** `src/configs/routes.ts`

```typescript
export const ROUTES = {
  ALERTS: '/alerts',
  ALERTS_SHOW: (id: number) => `/alerts/${id}`,
};
```

---

## Fluxos de Uso

### Fluxo 1: Receber Notificação via SSE

```
1. User está navegando no sistema (conexão SSE ativa)
2. Laravel cria novo alerta (status=1)
3. Laravel envia POST /api/notifications/notify
4. Event Bus → Broadcast via SSE para todos os clientes conectados
5. NotificationContext recebe evento SSE:
   - Dispara fetchNotifications() automaticamente
   - Atualiza lista de alertas
6. CriticalAlertManager detecta alerta crítico (status=1):
   - Abre CriticalAlertModal automaticamente
   - User vê modal instantaneamente (< 1s)
7. NotificationBell atualiza automaticamente:
   - Badge vermelho aparece com contagem
   - Animação de ping chama atenção
8. User pode:
   - Ver detalhes no modal (botão "Ver Detalhes")
   - Clicar no sino para ver lista completa
   - Navegação para /alerts/{id}
```

### Fluxo 2: Analisar Alerta

```
1. User acessa /alerts/{id}
2. AlertPageProvider carrega dados do alerta
3. AlertForm renderiza:
   - Informações do alerta (ID, data, status)
   - Mapa com pontos relacionados (CQL filter)
   - Tabela de pontos IP
   - Botões de análise (se tiver permissão)
4. User analisa informações
5. User clica em um dos botões:
   - "Falso positivo"
   - "Furto não mitigado"
   - "Furto mitigado"
6. updateAlertStatusAction(id, { status }) é chamado
7. Feedback de sucesso/erro
8. Redirect para /alerts
9. NotificationContext se manterá atualizado via SSE (tempo real)
```

### Fluxo 3: Visualizar no Mapa

```
1. User está navegando o mapa (/map)
2. User clica em ponto de alerta (feature type = ALERT)
3. ModalAlert abre
4. showAlertAction(id_alert) busca dados
5. AlertForm renderiza em modo map view:
   - Informações básicas
   - Tabela de pontos
   - Sem mapa (já está no contexto)
   - Sem botões de ação
6. User pode:
   - Fechar modal
   - Clicar em link para ir para /alerts/{id}
```

### Fluxo 4: Filtrar e Pesquisar

```
1. User acessa /alerts
2. User preenche filtros:
   - Busca: "Rua das Flores"
   - Status: "Não verificado"
   - Data inicial: "2025-01-01"
   - Data final: "2025-01-31"
3. useEffect detecta mudança em filtros
4. startTransition(() => {
     getAlertsAction(filters)
   })
5. DataTable renderiza resultados
6. User clica em ícone de visualização
7. Navegação para /alerts/{id}
```

---

## Melhorias Futuras Sugeridas

### 1. WebSocket para Updates em Tempo Real

**Caso de Uso:** Quando alerta é atualizado por outro usuário

```typescript
// AlertPageContext com WebSocket
useEffect(() => {
  const ws = new WebSocket(`ws://api/alerts/${id}/subscribe`);

  ws.onmessage = (event) => {
    const updatedAlert = JSON.parse(event.data);
    setAlert(updatedAlert);
  };

  return () => ws.close();
}, [id]);
```

### 2. Cache Local com React Query

**Problema:** Múltiplas requisições para mesmos alertas

**Solução:**

```typescript
import { useQuery } from '@tanstack/react-query';

const { data: alert } = useQuery({
  queryKey: ['alert', id],
  queryFn: () => showAlertAction(id),
  staleTime: 30000, // Cache por 30s
});
```

### 3. Filtro de Data no NotificationBell

**Feature:** Permitir filtrar notificações por período

```tsx
<DropdownMenu>
  <DateRangePicker onChange={setDateRange} />
  {filteredNotifications.map(...)}
</DropdownMenu>
```

### 4. Auto-refresh Após Atualização

**Problema:** Após marcar alerta, user precisa clicar para atualizar

**Solução:**

```typescript
const handleUpdateStatus = async (status: number) => {
  await updateAlertStatusAction(id, { status });
  // Auto-refresh notification context
  refreshNotifications();
  // Redirect
  router.push('/alerts');
};
```

---

## Troubleshooting

### Notificações não aparecem

**Sintomas:** Sino permanece cinza, sem badge

**Possíveis Causas:**

1. User não tem permissão `view_alert`
2. API retornando erro
3. Alertas já foram verificados (status ≠ 1)

**Debug:**

```tsx
// Adicionar logs no NotificationContext
console.log('Fetching notifications...', { filters });
console.log('Response:', response);
console.log('Notifications:', notifications);
```

### Mapa não carrega pontos do alerta

**Sintomas:** Mapa vazio ou erro no console

**Possíveis Causas:**

1. CQL filter incorreto
2. Layer `vw_alert_points` não existe no GeoServer
3. Permissões WFS no GeoServer

**Debug:**

```tsx
// Verificar CQL filter
console.log('CQL Filter:', `id_alert = ${alert.id}`);

// Testar URL manualmente
// https://geoserver.example.com/geoserver/wfs?
//   service=WFS&version=1.0.0&request=GetFeature
//   &typeName=cml_londrina:vw_alert_points
//   &CQL_FILTER=id_alert=123
//   &outputFormat=application/json
```

### Botões de ação não aparecem

**Sintomas:** AlertForm mostra apenas informações, sem botões

**Possíveis Causas:**

1. User não tem permissão `register_theft_analysis`
2. `isMapView` está como `true`

**Debug:**

```tsx
console.log('Has permission:', hasPermission(profile, 'register_theft_analysis'));
console.log('Is map view:', isMapView);
```

---

## Referências

- [Next.js App Router](https://nextjs.org/docs/app)
- [React Context API](https://react.dev/reference/react/useContext)
- [Leaflet Documentation](https://leafletjs.com/)
- [GeoServer WFS Reference](https://docs.geoserver.org/stable/en/user/services/wfs/reference.html)
- [Server-Sent Events (SSE)](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)

---

**Última atualização:** 2025-10-16
**Versão:** 1.0
**Autor:** Sistema de Documentação Automática
