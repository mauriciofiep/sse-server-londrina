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
- `src/services/sse-service.ts` - Serviço singleton para gerenciar conexão SSE
- `src/app/api/notifications/stream/route.ts` - Endpoint SSE (GET)
- `src/app/api/notifications/notify/route.ts` - Endpoint para receber notificações do Laravel (POST)
- `src/hooks/useSSE.ts` - Hook React para conectar ao SSE Service

---

## Arquitetura e Fluxo de Dados

### Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                 SSE Service (Singleton Global)              │
│  • 1 EventSource para toda aplicação                        │
│  • Persiste através de HMR, navegação, remontagens          │
│  • Reconexão automática (máx 5 tentativas)                  │
│  • EventEmitter com suporte a 100 listeners                 │
└─────────────────────────────────────────────────────────────┘
         ↕ (useSSE hook - múltiplos componentes conectam)
┌─────────────────────────────────────────────────────────────┐
│                    Admin Layout                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           NotificationProvider                        │  │
│  │  • Conecta ao SSE Service via useSSE()                │  │
│  │  • Refresh automático ao receber evento 'new-alert'   │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │              Header                             │  │  │
│  │  │  ┌──────────────────────────────────────────┐   │  │  │
│  │  │  │      NotificationBell                    │   │  │  │
│  │  │  │  • Exibe últimos 5 alertas               │   │  │  │
│  │  │  │  • Badge com contagem não verificados    │   │  │  │
│  │  │  │  • Auto-refresh ao abrir dropdown        │   │  │  │
│  │  │  └──────────────────────────────────────────┘   │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  │                                                       │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │      CriticalAlertManager                       │  │  │
│  │  │  • Conecta ao SSE Service via useSSE()          │  │  │
│  │  │  • Escuta eventos 'new-alert'                   │  │  │
│  │  │  • Abre modal automaticamente (status=1)        │  │  │
│  │  │  └─> CriticalAlertModal (visual only)           │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              Rotas de Alertas                         │  │
│  │                                                       │  │
│  │  /alerts                                              │  │
│  │  ├─ Listagem com filtros                              │  │
│  │  ├─ Paginação                                         │  │
│  │  └─ DataTable                                         │  │
│  │                                                       │  │
│  │  /alerts/[id]                                         │  │
│  │  ├─ AlertPageProvider                                 │  │
│  │  ├─ AlertForm (modo completo)                         │  │
│  │  ├─ GeoServerMap com CQL filter                       │  │
│  │  └─ Botões de análise                                 │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    Mapa (GeoServerMap)                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  User clica em ponto de alerta                        │  │
│  │       ↓                                               │  │
│  │  ModalAlert abre                                      │  │
│  │       ↓                                               │  │
│  │  AlertForm (modo map view)                            │  │
│  │  • Informações básicas                                │  │
│  │  • Tabela de pontos                                   │  │
│  │  • Sem botões de ação                                 │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   Backend API (Laravel)                     │
│                                                             │
│  GET    /api/alerts              → Listar com filtros       │
│  GET    /api/alerts/{id}         → Detalhes do alerta       │
│  PATCH  /api/alerts/{id}/analysis → Atualizar status        │
│  POST   /api/notifications/notify → Notificar Next.js       │
└─────────────────────────────────────────────────────────────┘
```

### Fluxo de Notificações em Tempo Real (SSE)

```
┌────────────────────────────────────────────────────────────────┐
│                     Backend Laravel                            │
│                                                                │
│  1. Novo alerta criado (status=1)                              │
│  2. Laravel envia POST /api/notifications/notify               │
│     Headers: x-api-key: INTERNAL_API_KEY                       │
│     Body: { type: 'new-alert', data: AlertProps }              │
│         ↓                                                      │
└────────────────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────────────────┐
│              Frontend Next.js - Event Bus                      │
│                                                                │
│  3. POST /api/notifications/notify recebe notificação          │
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
│  ┌──────────────────────────────────────────────────────┐      │
│  │  A) NotificationContext                              │      │
│  │     • Detecta lastEvent.type === 'new-alert'         │      │
│  │     • Dispara fetchNotifications() → GET /api/alerts │      │
│  │     • Atualiza lista (últimos 5 alertas)             │      │
│  │     • NotificationBell atualiza badge                │      │
│  └──────────────────────────────────────────────────────┘      │
│         ↓                                                      │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  B) CriticalAlertManager                             │      │
│  │     • Detecta lastEvent.type === 'new-alert'         │      │
│  │     • Se alert.status === 1 (crítico)                │      │
│  │     • Abre CriticalAlertModal automaticamente        │      │
│  │     • Usuário vê alerta instantaneamente             │      │
│  └──────────────────────────────────────────────────────┘      │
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
- **Tocar som de alerta** para chamar atenção do usuário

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

**Sistema de Som de Alerta:**

- ✅ **Web Audio API** - Som gerado programaticamente (sem arquivos)
- ✅ **3 beeps curtos** - 800 Hz, 100ms cada, 150ms de intervalo
- ✅ **Fade in/out suave** - Volume 0 → 0.3 → 0 (sem cliques)
- ✅ **Toca apenas uma vez** por alerta (via `useRef`)
- ✅ **Cleanup automático** - AudioContext fechado ao desmontar

**Implementação do Som:**

```typescript
const playAlertSound = () => {
  const audioContext = new AudioContext();
  const beepCount = 3;
  const beepDuration = 0.1; // 100ms
  const beepFrequency = 800; // Hz
  const beepGap = 0.15; // 150ms entre beeps

  for (let i = 0; i < beepCount; i++) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sine'; // Som suave
    oscillator.frequency.value = beepFrequency;

    // Fade in/out
    const startTime = currentTime + i * (beepDuration + beepGap);
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, startTime + beepDuration);

    oscillator.start(startTime);
    oscillator.stop(startTime + beepDuration);
  }
};

// Tocar som quando modal abrir
useEffect(() => {
  if (open && alert && !hasPlayedRef.current) {
    playAlertSound();
    hasPlayedRef.current = true;
  }
}, [open, alert]);
```

**Comportamento:**

- Modal controlado por props `open` e `onClose`
- **Som toca automaticamente** quando modal abre (primeira vez)
- Som NÃO toca se mesmo alerta já foi exibido (controle via `hasPlayedRef`)
- Usa Shadcn/ui Dialog component
- Botão X no canto superior direito para fechar
- AudioContext é fechado quando componente desmonta (evita memory leak)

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
|--------|--------------------|-------------------|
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
|--------------|--------------------------|------------------------------------------|
| Latência | ~30s | < 1s |
| Requisições | 1 a cada 30s | 1 inicial + heartbeat 30s |
| Conexões | HTTP curtas (múltiplas) | 1 HTTP long-lived (singleton) |
| Consumo | Alto (polling constante) | Baixo (eventos apenas quando necessário) |
| Tempo real | ❌ Não | ✅ Sim |
| Persistência | ❌ Perde em navegação | ✅ Mantém (debounce 15s) |
| Buffer | ❌ Não | ✅ Sim (últimos 30s) |
| Reconexão | ❌ Manual | ✅ Automática (máx 5x) |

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

### 2. SSE Service (`src/services/sse-service.ts`)

**Descrição:** Serviço singleton para gerenciar uma única conexão SSE persistente em toda a aplicação.

**Padrão:** Singleton Pattern

**Características:**

- ✅ **Uma única conexão EventSource** para toda a aplicação
- ✅ **Persiste através de HMR** (Hot Module Replacement)
- ✅ **Persiste através de navegação** entre páginas
- ✅ **Reconexão automática** com backoff exponencial
- ✅ **Suporte a múltiplos listeners** (até 100 simultâneos)

**Implementação:**

```typescript
class SSEService extends EventEmitter {
  private static instance: SSEService;
  private eventSource: EventSource | null = null;
  private status: SSEStatus = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000; // 3 segundos

  static getInstance(): SSEService {
    if (!SSEService.instance) {
      SSEService.instance = new SSEService();
    }
    return SSEService.instance;
  }

  // Conectar (reutiliza conexão existente se já estiver conectado)
  connect(url: string): void;

  // Desconectar (usado em logout)
  disconnect(resetReconnectAttempts = true): void;

  // Retorna status atual
  getStatus(): SSEStatus;

  // Verifica se está conectado
  isConnected(): boolean;

  // Conta listeners ativos
  getListenerCount(): number;
}

export const sseService = SSEService.getInstance();
```

**Eventos Emitidos:**

```typescript
// Mudança de status
sseService.on('status-change', (status: SSEStatus) => {
  // 'connecting' | 'connected' | 'disconnected' | 'error'
});

// Novo alerta recebido
sseService.on('new-alert', (eventData: unknown) => {
  // eventData contém: { type, timestamp, data: AlertProps }
});

// Heartbeat (keep-alive)
sseService.on('heartbeat', (eventData: unknown) => {
  // eventData contém: { type, timestamp, data: { message } }
});

// Falha ao reconectar (após todas tentativas)
sseService.on('reconnect-failed', () => {
  // Conexão não pôde ser restabelecida
});
```

**Ciclo de Vida:**

```
1. App inicia → sseService.connect('/api/notifications/stream')
2. EventSource criado → status: 'connecting'
3. Conexão estabelecida → status: 'connected'
4. Erro de rede → status: 'error' → Tenta reconectar (máx 5x)
5. Reconexão bem-sucedida → status: 'connected'
6. Logout → sseService.disconnect() → status: 'disconnected'
```

**Vantagens do Singleton:**

- 📉 **Menor consumo de recursos** (1 conexão vs N conexões)
- 🔄 **Persistência entre navegações** (não perde eventos)
- 🚀 **Mais rápido** (não reconecta a cada mudança de página)
- 🎯 **Centralizado** (gerenciamento único de reconexão)

---

### 3. Event Bus - Tipos e Helpers

**Tipos de Eventos:**

```typescript
// src/lib/event-bus.ts
export enum NotificationEventType {
  NEW_ALERT = 'new-alert',
  HEARTBEAT = 'heartbeat',
}

export interface NotificationEvent {
  type: NotificationEventType;
  timestamp: number;
  data: AlertProps | { message: string; sessionId?: string; isReconnection?: boolean };
}
```

**Publicação de Eventos:**

Os eventos são publicados diretamente no código do endpoint `/api/notifications/notify`:

```typescript
// Publicar novo alerta
eventBus.publish({
  type: NotificationEventType.NEW_ALERT,
  timestamp: Date.now(),
  data: alert,
});

// Publicar heartbeat
eventBus.publish({
  type: NotificationEventType.HEARTBEAT,
  timestamp: Date.now(),
  data: { message: 'ping' },
});
```

---

### 4. POST Endpoint - Notify (`src/app/api/notifications/notify/route.ts`)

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
    eventBus.publish({
      type: NotificationEventType.NEW_ALERT,
      timestamp: Date.now(),
      data: data as AlertProps,
    });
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

### 5. GET Endpoint - SSE Stream (`src/app/api/notifications/stream/route.ts`)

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

**Características Especiais:**

- ✅ **Gerenciamento de Sessões** com Map persistente (globalThis)
- ✅ **Session ID baseado em hash do token** (reconexões mantêm mesma sessão)
- ✅ **Debounce de 15 segundos** para cleanup (permite navegação entre páginas)
- ✅ **Buffer de eventos recentes** (últimos 30s são reenviados em reconexões)
- ✅ **Limpeza automática** de sessões inativas (a cada 5 minutos)

**Implementação:**

```typescript
// Map persistente através de HMR usando globalThis
const activeSessions: Map<string, SSESession> = globalForSessions.sseSessions ?? new Map();

// Gerar session ID estável baseado no token
function generateSessionId(token: string): string {
  return createHash('md5').update(token.trim()).digest('hex').substring(0, 16);
}

export async function GET(request: NextRequest) {
  // 1. Verificar autenticação
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) {
    return new Response('Unauthorized', { status: 401 });
  }

  // 2. Gerar session ID estável
  const sessionId = generateSessionId(token);
  let session = activeSessions.get(sessionId);
  let isReconnection = false;

  // 3. Detectar reconexão
  if (session && session.token === token) {
    isReconnection = true;
    if (session.cleanupTimeout) {
      clearTimeout(session.cleanupTimeout); // Cancelar cleanup pendente
    }
    session.lastActivity = Date.now();
  }

  // 4. Criar ReadableStream
  const stream = new ReadableStream({
    start(controller) {
      const sendEvent = (event: NotificationEvent) => {
        const sseData = `event: ${event.type}\ndata: ${JSON.stringify(event)}\nid: ${Date.now()}\n\n`;
        controller.enqueue(encoder.encode(sseData));
      };

      // Enviar evento de conexão estabelecida
      sendEvent({
        type: NotificationEventType.HEARTBEAT,
        timestamp: Date.now(),
        data: { message: 'connected', sessionId, isReconnection },
      });

      // CRÍTICO: Sempre criar novos listeners (não reutilizar)
      if (isReconnection && session) {
        session.unsubscribeNewAlert();
        session.unsubscribeHeartbeat();
      }

      const wrapSendEvent = (event: NotificationEvent) => sendEvent(event);

      const unsubscribeNewAlert = eventBus.subscribe(
        NotificationEventType.NEW_ALERT,
        wrapSendEvent,
      );
      const unsubscribeHeartbeat = eventBus.subscribe(
        NotificationEventType.HEARTBEAT,
        wrapSendEvent,
      );

      // Atualizar/criar sessão
      session = { token, unsubscribeNewAlert, unsubscribeHeartbeat, lastActivity: Date.now() };
      activeSessions.set(sessionId, session);

      // Reenviar eventos recentes do buffer (últimos 30s)
      const recentEvents = eventBus.getRecentEvents(30000);
      if (recentEvents.length > 0) {
        setTimeout(() => recentEvents.forEach(sendEvent), 100);
      }

      // Heartbeat a cada 30s
      const heartbeatInterval = setInterval(() => {
        sendEvent({
          type: NotificationEventType.HEARTBEAT,
          timestamp: Date.now(),
          data: { message: 'ping' },
        });
      }, 30000);

      // Cleanup com debounce de 15s
      const cleanup = () => {
        clearInterval(heartbeatInterval);
        try {
          controller.close();
        } catch {}

        const currentSession = activeSessions.get(sessionId);
        if (currentSession) {
          currentSession.cleanupTimeout = setTimeout(() => {
            const sessionToCleanup = activeSessions.get(sessionId);
            if (sessionToCleanup) {
              sessionToCleanup.unsubscribeNewAlert();
              sessionToCleanup.unsubscribeHeartbeat();
              activeSessions.delete(sessionId);
            }
          }, 15000); // 15 segundos de debounce
        }
      };

      request.signal.addEventListener('abort', cleanup);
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

**Por que Debounce de 15s?**

Permite navegação entre páginas sem perder conexão:

1. User navega de `/alerts` → `/dashboard` (conexão fecha)
2. Timeout de 15s é agendado
3. User navega de volta para `/alerts` antes dos 15s
4. Nova conexão detecta sessionId existente (reconexão)
5. Timeout é cancelado → sessão mantida
6. Nenhum evento foi perdido (buffer reenvia últimos 30s)

---

### 6. Hook useSSE (`src/hooks/useSSE.ts`)

**Descrição:** Custom React Hook para conectar ao SSE Service singleton e receber eventos em tempo real.

**⚠️ IMPORTANTE:** Este hook **NÃO cria** uma nova conexão EventSource. Ele apenas **conecta** ao serviço singleton que gerencia **uma única conexão global** para toda a aplicação.

**Assinatura:**

```typescript
function useSSE(url: string, enabled?: boolean): UseSSEReturn;

interface UseSSEReturn {
  status: SSEStatus;
  lastEvent: NotificationEvent | null;
  error: string | null;
  isConnected: boolean;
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
    // Verificar se SSE está habilitado
    if (!enabled || process.env.NEXT_PUBLIC_USE_SSE !== 'true') {
      setStatus('disconnected');
      return;
    }

    // ═══════════════════════════════════════════════════════════
    // CONECTAR AO SERVIÇO SINGLETON (reutiliza conexão existente)
    // ═══════════════════════════════════════════════════════════
    sseService.connect(url);

    // ═══════════════════════════════════════════════════════════
    // REGISTRAR LISTENERS
    // ═══════════════════════════════════════════════════════════

    const handleStatusChange = (newStatus: SSEStatus) => {
      setStatus(newStatus);
      setError(null);
    };

    const handleNewAlert = (eventData: unknown) => {
      const data = eventData as { data?: { id?: number }; timestamp?: number };
      setLastEvent({
        type: 'new-alert',
        timestamp: data.timestamp || Date.now(),
        data: data.data || eventData,
      });
    };

    const handleHeartbeat = (eventData: unknown) => {
      const data = eventData as { data?: unknown; timestamp?: number };
      setLastEvent({
        type: 'heartbeat',
        timestamp: data.timestamp || Date.now(),
        data: data.data || eventData,
      });
    };

    const handleReconnectFailed = () => {
      setError('Não foi possível reconectar ao servidor. Verifique sua conexão.');
      setStatus('error');
    };

    // Adicionar listeners ao serviço
    sseService.on('status-change', handleStatusChange);
    sseService.on('new-alert', handleNewAlert);
    sseService.on('heartbeat', handleHeartbeat);
    sseService.on('reconnect-failed', handleReconnectFailed);

    // Atualizar status inicial
    setStatus(sseService.getStatus());

    // ═══════════════════════════════════════════════════════════
    // CLEANUP: REMOVER LISTENERS (NÃO DESCONECTAR!)
    // ═══════════════════════════════════════════════════════════

    return () => {
      sseService.off('status-change', handleStatusChange);
      sseService.off('new-alert', handleNewAlert);
      sseService.off('heartbeat', handleHeartbeat);
      sseService.off('reconnect-failed', handleReconnectFailed);

      // ⚠️ IMPORTANTE: NÃO chamar sseService.disconnect() aqui!
      // A conexão deve persistir através de:
      // - Remontagens de componentes
      // - Navegação entre páginas
      // - Hot reload (HMR)
      //
      // A conexão só deve ser fechada:
      // - No logout do usuário
      // - Ao fechar aba/navegador (automático)
    };
  }, [url, enabled]);

  return {
    status,
    lastEvent,
    error,
    isConnected: status === 'connected',
  };
}
```

**Exemplo de Uso:**

```typescript
function MyComponent() {
  const { status, lastEvent, error, isConnected } = useSSE('/api/notifications/stream');

  useEffect(() => {
    if (lastEvent && lastEvent.type === 'new-alert') {
      console.log('Novo alerta recebido:', lastEvent.data);
      // Fazer algo com o alerta...
    }
  }, [lastEvent]);

  if (error) return <div>Erro: {error}</div>;
  if (status === 'connecting') return <div>Conectando...</div>;
  if (!isConnected) return <div>Desconectado</div>;

  return <div>Conectado ao SSE ✅</div>;
}
```

**Diferença vs Implementação Tradicional:**

| Aspecto                 | Tradicional (EventSource direto) | Atual (SSE Service Singleton)       |
| ----------------------- | -------------------------------- | ----------------------------------- |
| Conexões                | N conexões (1 por componente)    | 1 conexão global                    |
| Persistência HMR        | ❌ Perde conexão                 | ✅ Mantém conexão                   |
| Navegação entre páginas | ❌ Reconecta sempre              | ✅ Reutiliza conexão (debounce 15s) |
| Consumo de recursos     | Alto (múltiplas conexões)        | Baixo (conexão única)               |
| Gerenciamento           | Descentralizado                  | Centralizado                        |
| Reconexão               | Por componente                   | Global (1 vez para todos)           |

---

### Fluxo Completo SSE

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. Cliente conecta ao sistema                                   │
│    → useSSE('/api/notifications/stream')                        │
│    → sseService.connect(url) (singleton)                        │
│    → EventSource criado (1 conexão global)                      │
│    → Conexão SSE estabelecida                                   │
│    → Status: 'connected'                                        │
│    → Session ID gerado (hash MD5 do token)                      │
│    → Sessão armazenada no Map (globalThis)                      │
└─────────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. Laravel cria alerta                                          │
│    → POST /api/notifications/notify                             │
│    → Headers: x-api-key: INTERNAL_API_KEY                       │
│    → Body: { type: 'new-alert', data: AlertProps }              │
└─────────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. Event Bus (Next.js)                                          │
│    → eventBus.publish({ type: 'new-alert', data, timestamp })   │
│    → eventBus.emit('new-alert', event)                          │
│    → Evento armazenado no buffer (últimos 5 min)                │
│    → Broadcast para TODOS os clientes conectados via SSE        │
└─────────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. SSE Stream envia para clientes                               │
│    → Todas sessões ativas recebem evento                        │
│    → sendEvent() → controller.enqueue(sseData)                  │
│    → Formato: event: new-alert\ndata: {...}\nid: timestamp\n\n  │
└─────────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. SSE Service (Frontend Singleton)                             │
│    → EventSource dispara evento 'new-alert'                     │
│    → sseService.emit('new-alert', eventData)                    │
│    → Todos listeners registrados recebem evento                 │
└─────────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 6. useSSE hook atualiza estado                                  │
│    → handleNewAlert(eventData) executado                        │
│    → setLastEvent({ type: 'new-alert', data, timestamp })       │
│    → Componente re-renderiza                                    │
└─────────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ 7. Componentes React reagem                                     │
│    → NotificationContext: fetchNotifications() (refresh lista)  │
│    → CriticalAlertManager: Abre modal se status=1               │
│    → NotificationBell: Badge atualiza automaticamente           │
└─────────────────────────────────────────────────────────────────┘
```

**Fluxo de Navegação Entre Páginas (sem perder eventos):**

```
1. User em /alerts (conexão SSE ativa)
2. User navega para /dashboard
   → Componente desmonta
   → useSSE cleanup: remove listeners (NÃO desconecta)
   → SSE Service mantém conexão ativa
   → Backend: timeout de 15s agendado para cleanup
3. User navega de volta para /alerts (antes de 15s)
   → useSSE mount: sseService.connect() (reutiliza conexão)
   → useSSE registra novos listeners
   → Backend: reconexão detectada (mesmo sessionId)
   → Backend: timeout de 15s cancelado
   → Backend: reenvia eventos do buffer (últimos 30s)
4. ZERO eventos perdidos ✅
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
1. User está navegando no sistema
   → SSE Service conectado (singleton global)
   → Status: 'connected'
2. Laravel cria novo alerta (status=1)
3. Laravel envia POST /api/notifications/notify
   → Headers: x-api-key: INTERNAL_API_KEY
   → Body: { type: 'new-alert', data: AlertProps }
4. Next.js /api/notifications/notify
   → Valida x-api-key
   → Event Bus → publish({ type: 'new-alert', data })
   → Evento armazenado no buffer (últimos 5 min)
5. Event Bus → Broadcast via SSE
   → Todas sessões ativas recebem evento
   → sendEvent() → controller.enqueue()
6. SSE Service (Frontend Singleton)
   → EventSource dispara evento 'new-alert'
   → sseService.emit('new-alert', eventData)
7. Componentes React recebem evento:
   A) NotificationContext:
      - useSSE detecta lastEvent.type === 'new-alert'
      - Dispara fetchNotifications() automaticamente
      - Atualiza lista de alertas
   B) CriticalAlertManager:
      - useSSE detecta lastEvent.type === 'new-alert'
      - Se alert.status === 1 (crítico)
      - Abre CriticalAlertModal automaticamente
      - User vê modal instantaneamente (< 1s)
8. NotificationBell atualiza automaticamente:
   → Badge vermelho aparece com contagem
   → Animação de ping chama atenção
9. User pode:
   → Ver detalhes no modal (botão "Ver Detalhes")
   → Clicar no sino para ver lista completa
   → Navegação para /alerts/{id}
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

## Sistema de Logs

O sistema de alertas utiliza um **logger condicional** que só exibe logs em desenvolvimento (`NODE_ENV === 'development'`).

**Arquivo:** `src/lib/logger.ts`

**Métodos Disponíveis:**

```typescript
import { logger } from '~/lib/logger';

// Logs apenas em desenvolvimento
logger.debug('[ComponentName] Mensagem de debug');
logger.info('[ComponentName] Mensagem informativa');
logger.warn('[ComponentName] Aviso');
logger.error('[ComponentName] Erro');
```

**Componentes que Usam Logger:**

- `NotificationContext` - Logs de refresh e eventos SSE
- `CriticalAlertManager` - Logs de processamento de alertas críticos
- `useSSE` - Logs de conexão e eventos recebidos
- `sse-service.ts` - Logs detalhados de conexão e reconexão
- `event-bus.ts` - Logs de publicação e subscrição de eventos
- `/api/notifications/stream/route.ts` - Logs de gerenciamento de sessões
- `/api/notifications/notify/route.ts` - Logs de recebimento de notificações

**Exemplo de Log em Desenvolvimento:**

```
[SSE Service] 🏗️ Criando instância singleton
[SSE Service] 🔌 Conectando a: /api/notifications/stream
[SSE Service] ✅ Conexão estabelecida com sucesso
[useSSE] 🚨 Novo alerta recebido no hook: { id: 123, status: 1 }
[NotificationContext] Novo alerta recebido via SSE
[NotificationContext] Disparando refresh para buscar dados atualizados...
[CriticalAlertManager] 📩 Processando novo alerta: { id: 123, status: 1 }
[CriticalAlertManager] ✅ Abrindo modal para alerta crítico ID: 123
[EventBus] Evento publicado: new-alert (listeners: 3)
[SSE] 📤 Evento enviado: new-alert para sessão: a3f8b2c9d4e5...
```

**Benefícios:**

- ✅ Debug facilitado em desenvolvimento
- ✅ Zero overhead em produção
- ✅ Rastreamento completo do fluxo SSE
- ✅ Identificação rápida de problemas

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
// Verificar status da conexão SSE
const { status, isConnected, error } = useSSE('/api/notifications/stream');
console.log('SSE Status:', status);
console.log('Is Connected:', isConnected);
console.log('SSE Error:', error);

// Verificar logs do SSE Service (em desenvolvimento)
// Abrir DevTools Console e procurar por:
// [SSE Service] ✅ Conexão estabelecida com sucesso
// [useSSE] 🚨 Novo alerta recebido no hook
// [NotificationContext] Disparando refresh...

// Adicionar logs no NotificationContext
console.log('Fetching notifications...', { filters });
console.log('Response:', response);
console.log('Notifications:', notifications);
```

**Verificações:**

1. Variável de ambiente: `NEXT_PUBLIC_USE_SSE=true`
2. SSE Service está conectado: verificar logs no console
3. Endpoint `/api/notifications/stream` está respondendo 200
4. Laravel está enviando notificações para `/api/notifications/notify`
5. INTERNAL_API_KEY está configurado corretamente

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

### SSE não conecta ou desconecta frequentemente

**Sintomas:** Status permanece em 'connecting' ou 'error'

**Possíveis Causas:**

1. `NEXT_PUBLIC_USE_SSE` não está como `'true'` (string)
2. Cookie de autenticação não está sendo enviado
3. Proxy/firewall bloqueando conexões SSE
4. Nginx com buffer ativo (precisa X-Accel-Buffering: no)

**Debug:**

```tsx
// 1. Verificar variável de ambiente
console.log('USE_SSE:', process.env.NEXT_PUBLIC_USE_SSE);

// 2. Verificar cookie
document.cookie.split(';').forEach((c) => console.log(c.trim()));

// 3. Testar endpoint SSE manualmente
// Abrir em nova aba: http://localhost:3000/api/notifications/stream
// Deve aparecer: event: heartbeat

// 4. Verificar logs do SSE Service
// Procurar por erros no console:
// [SSE Service] 💥 Erro na conexão SSE
// [SSE Service] 🔄 Tentando reconectar (1/5)...

// 5. Verificar reconexão automática
const { status } = useSSE('/api/notifications/stream');
console.log('Tentativas de reconexão:', sseService.reconnectAttempts);
```

**Soluções:**

```bash
# 1. Verificar .env.local
NEXT_PUBLIC_USE_SSE=true  # ✅ String 'true'
# NÃO use: NEXT_PUBLIC_USE_SSE=1 ou true (sem aspas)

# 2. Nginx - adicionar ao location /
proxy_set_header Connection '';
proxy_http_version 1.1;
chunked_transfer_encoding off;
proxy_buffering off;
proxy_cache off;
```

---

### Eventos SSE duplicados ou não chegam

**Sintomas:** Modal aparece 2x para mesmo alerta ou eventos não chegam

**Possíveis Causas:**

1. Múltiplas instâncias do SSE Service (erro de implementação)
2. Listeners não foram removidos corretamente
3. Buffer do Event Bus não está funcionando

**Debug:**

```tsx
// 1. Verificar número de listeners
console.log('Listeners ativos:', sseService.getListenerCount());
// Deve ser: 2 por componente usando useSSE (new-alert + heartbeat)

// 2. Verificar Event Bus
import { eventBus } from '~/lib/event-bus';
console.log('Listeners new-alert:', eventBus.getListenerCount(NotificationEventType.NEW_ALERT));
console.log('Listeners heartbeat:', eventBus.getListenerCount(NotificationEventType.HEARTBEAT));
console.log('Total listeners:', eventBus.getTotalListeners());

// 3. Verificar buffer de eventos
console.log('Eventos recentes:', eventBus.getRecentEvents(30000));

// 4. Verificar sessões ativas no backend
// Logs: [SSE] 📊 Total de sessões ativas: X
```

**Soluções:**

- Se listeners > esperado: Verificar cleanup do useEffect
- Se eventos duplicados: Verificar se CriticalAlertManager não está usando Set para controle
- Se buffer vazio: Event Bus pode ter sido reiniciado (HMR excessivo)

---

### Modal crítico não abre automaticamente

**Sintomas:** Alerta criado mas modal não aparece

**Possíveis Causas:**

1. `alert.status !== 1` (não é crítico)
2. CriticalAlertManager não está montado no layout
3. Evento SSE não está chegando
4. Alerta já foi exibido anteriormente (Set de IDs mostrados)

**Debug:**

```tsx
// 1. Verificar dados do alerta no evento SSE
// Procurar nos logs:
// [CriticalAlertManager] 📩 Processando novo alerta: { id: 123, status: 1 }

// 2. Se não aparecer, verificar:
const { lastEvent } = useSSE('/api/notifications/stream');
console.log('Último evento:', lastEvent);

// 3. Verificar se alerta é crítico
if (lastEvent?.type === 'new-alert') {
  const alert = lastEvent.data as AlertProps;
  console.log('Status do alerta:', alert.status);
  console.log('É crítico?', alert.status === 1);
}

// 4. Verificar se CriticalAlertManager está renderizado
// Buscar no HTML: <div role="dialog"> (quando modal aberto)
```

**Soluções:**

- Garantir que `CriticalAlertManager` está dentro de `NotificationProvider` no layout
- Verificar se Laravel está enviando `status: 1` no payload
- Limpar Set de alertas mostrados (recarregar página)

---

### Som de alerta não toca

**Sintomas:** Modal aparece mas não há som

**Possíveis Causas:**

1. **Autoplay bloqueado pelo navegador** (política de segurança)
2. Volume do sistema está mudo
3. Erro ao criar AudioContext
4. Som já tocou anteriormente (hasPlayedRef = true)

**Debug:**

```tsx
// 1. Verificar logs no console
// Procurar por:
// [CriticalAlertModal] 🔔 Modal aberto, tocando som...
// [CriticalAlertModal] 🔊 Som de alerta tocado
// [CriticalAlertModal] ❌ Erro ao tocar som de alerta

// 2. Testar Web Audio API manualmente
const testAudio = () => {
  const audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.value = 800;
  gainNode.gain.value = 0.3;

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.5);

  console.log('AudioContext state:', audioContext.state);
};

// Executar no console do navegador
testAudio();

// 3. Verificar permissões de áudio
navigator.permissions
  .query({ name: 'microphone' as PermissionName })
  .then((result) => console.log('Audio permission:', result.state));
```

**Soluções:**

**1. Problema: Autoplay bloqueado (Chrome, Firefox, Safari)**

O navegador bloqueia áudio automático até que haja interação do usuário.

```tsx
// Solução A: Garantir que som só toca após interação
// O modal já está sendo aberto por ação do sistema (SSE)
// mas o navegador pode ainda assim bloquear.

// Solução B: Pedir permissão de áudio na primeira interação
const requestAudioPermission = async () => {
  try {
    const audioContext = new AudioContext();
    await audioContext.resume(); // Requer interação do usuário
    console.log('AudioContext habilitado');
  } catch (error) {
    console.error('Erro ao habilitar áudio:', error);
  }
};

// Chamar em um botão de "Habilitar Notificações"
<Button onClick={requestAudioPermission}>Habilitar Notificações Sonoras</Button>;
```

**2. Problema: AudioContext suspendido**

```tsx
// Verificar estado do AudioContext
useEffect(() => {
  if (audioContextRef.current?.state === 'suspended') {
    audioContextRef.current
      .resume()
      .then(() => console.log('AudioContext resumed'))
      .catch((err) => console.error('Erro ao resumir:', err));
  }
}, []);
```

**3. Configurações do Navegador:**

- **Chrome:** chrome://settings/content/sound → Permitir sites reproduzirem som
- **Firefox:** about:preferences#privacy → Permissões → Autoplay → Permitir áudio
- **Safari:** Preferências → Sites → Reprodução Automática → Permitir

**4. Volume muito baixo?**

Ajustar volume no código (linha 68 do `critical-alert-modal.tsx`):

```typescript
// Mudar de 0.3 para 0.5 (50% do volume máximo)
gainNode.gain.linearRampToValueAtTime(0.5, startTime + 0.01);
```

**5. Testar em navegador diferente:**

- Chrome/Edge: Melhor suporte a Web Audio API
- Firefox: Boa compatibilidade
- Safari: Pode ter restrições mais rígidas

---

## Referências

- [Next.js App Router](https://nextjs.org/docs/app)
- [React Context API](https://react.dev/reference/react/useContext)
- [Leaflet Documentation](https://leafletjs.com/)
- [GeoServer WFS Reference](https://docs.geoserver.org/stable/en/user/services/wfs/reference.html)
- [Server-Sent Events (SSE)](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [AudioContext Interface](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext)
- [OscillatorNode](https://developer.mozilla.org/en-US/docs/Web/API/OscillatorNode)

---

## Arquitetura Técnica - Resumo

### Frontend (Next.js)

**SSE Client-Side:**

- **SSE Service Singleton** (`sse-service.ts`) - 1 conexão EventSource global
- **Hook useSSE** - Conecta componentes ao serviço singleton
- **Persistência** - Conexão sobrevive a HMR, navegação e remontagens

**Componentes:**

- **NotificationProvider** - Context com refresh automático via SSE
- **NotificationBell** - Sino com badge e dropdown (últimos 5 alertas)
- **CriticalAlertManager** - Detecta alertas críticos e abre modal automaticamente
- **CriticalAlertModal** - Modal visual + som de alerta (Web Audio API) para alertas status=1

### Backend (Next.js API Routes)

**SSE Server-Side:**

- **GET /api/notifications/stream** - Endpoint SSE com gerenciamento de sessões
  - Map persistente (globalThis) para sessões
  - Session ID baseado em hash MD5 do token
  - Debounce de 15s para cleanup (permite navegação)
  - Buffer de eventos (últimos 30s reenviados em reconexões)
  - Heartbeat a cada 30s
- **POST /api/notifications/notify** - Recebe notificações do Laravel
  - Autenticação via x-api-key
  - Publica eventos no Event Bus

**Event Bus:**

- **Singleton** - Instância única persistente (globalThis)
- **Pub/Sub** - EventEmitter do Node.js
- **Buffer** - Últimos 5 minutos de eventos (max 50)
- **Limpeza automática** - A cada 1 minuto

### Integração Laravel → Next.js

```
Laravel cria alerta
     ↓
POST /api/notifications/notify
     ↓
Event Bus → publish('new-alert')
     ↓
Broadcast via SSE → Todas sessões ativas
     ↓
SSE Service → emit('new-alert')
     ↓
useSSE hook → setLastEvent()
     ↓
Componentes React reagem
```

---

**Última atualização:** 2025-10-17
**Versão:** 2.0 (Documentação atualizada para refletir implementação final)
**Autor:** Sistema de Documentação Técnica
