import { NextRequest, NextResponse } from 'next/server';
import { AlertProps } from '~/interfaces/alerts';
import { publishNewAlert } from '~/lib/notification-events';

export const dynamic = 'force-dynamic';

/**
 * Notifier Endpoint
 * POST /api/notifications/notify
 *
 * Recebe notificações do backend Laravel e publica no Event Bus
 */
export async function POST(request: NextRequest) {
  try {
    console.log('[Notifier] Recebida notificação do backend');

    // 1. Validar autenticação (API Key do backend Laravel)
    const apiKey = request.headers.get('x-api-key');

    if (!apiKey || apiKey !== process.env.INTERNAL_API_KEY) {
      console.log('[Notifier] API Key inválida ou ausente');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse body
    const body = await request.json();
    const { type, data } = body;

    console.log(`[Notifier] Tipo: ${type}`, { alertId: data?.id });

    // 3. Validar payload
    if (!type || !data) {
      console.log('[Notifier] Payload inválido - tipo ou data ausente');
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    // 4. Processar notificação de novo alerta
    if (type === 'new-alert') {
      publishNewAlert(data as AlertProps);
      console.log('[Notifier] Evento new-alert publicado com sucesso');
      return NextResponse.json({ success: true });
    }

    // Tipo de evento não suportado
    console.log(`[Notifier] Tipo de evento desconhecido: ${type}`);
    return NextResponse.json({ error: 'Unknown event type' }, { status: 400 });
  } catch (error) {
    console.error('[Notifier] Erro ao processar notificação:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
