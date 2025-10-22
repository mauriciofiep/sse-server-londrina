import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { publishNewAlert, publishUpdateAlert } from '~/lib/notification-events';

export const dynamic = 'force-dynamic';

const NotifyPayloadSchema = z.object({
  type: z.enum(['new-alert', 'update-alert']),
  data: z.object({
    id: z.number(),
    date_time_registration: z.string(),
    status: z.number().min(1).max(4),
    status_label: z.string(),
  }),
});

/**
 * Notifier Endpoint
 * POST /api/notifications/notify
 *
 * Recebe notificações do backend Laravel e publica no Event Bus
 */
export async function POST(request: NextRequest) {
  try {
    console.log('[Notifier] Recebida notificação do backend');

    const apiKey = request.headers.get('x-api-key');
    const expectedKey = process.env.INTERNAL_API_KEY;

    if (!apiKey || !expectedKey) {
      console.log('[Notifier] API Key inválida ou ausente');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      const apiKeyBuffer = Buffer.from(apiKey);
      const expectedKeyBuffer = Buffer.from(expectedKey);

      if (apiKeyBuffer.length !== expectedKeyBuffer.length) {
        console.log('[Notifier] API Key com comprimento incorreto');
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      timingSafeEqual(apiKeyBuffer, expectedKeyBuffer);
    } catch {
      console.log('[Notifier] API Key inválida');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const payload = NotifyPayloadSchema.parse(body);
    const { type, data } = payload;

    console.log(`[Notifier] Tipo: ${type}`, { alertId: data.id });

    if (type === 'new-alert') {
      publishNewAlert(data);
      console.log('[Notifier] Evento new-alert publicado com sucesso');
      return NextResponse.json({ success: true });
    }

    if (type === 'update-alert') {
      publishUpdateAlert(data);
      console.log('[Notifier] Evento update-alert publicado com sucesso');
      return NextResponse.json({ success: true });
    }

    console.log(`[Notifier] Tipo de evento desconhecido: ${type}`);
    return NextResponse.json({ error: 'Unknown event type' }, { status: 400 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.log('[Notifier] Payload inválido:', error.errors);
      return NextResponse.json(
        {
          error: 'Invalid payload',
          details: error.errors,
        },
        { status: 400 },
      );
    }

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
