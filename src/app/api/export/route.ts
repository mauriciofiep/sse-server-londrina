import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { config } from '~/configs/config';
import { CONTENT_TYPES } from '~/configs/CONTENT_TYPES';

const DEFAULT_TYPE = 'xlsx';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const endpoint = searchParams.get('endpoint');
    const type = (searchParams.get('type') as keyof typeof CONTENT_TYPES) || DEFAULT_TYPE;
    const customFilename = searchParams.get('filename');

    if (!endpoint) {
      return NextResponse.json(
        { message: 'O parâmetro "endpoint" é obrigatório' },
        { status: 400 },
      );
    }

    // Validação do tipo
    if (!(type in CONTENT_TYPES)) {
      return NextResponse.json(
        { message: `Tipo de arquivo inválido. Use: ${Object.keys(CONTENT_TYPES).join(', ')}` },
        { status: 400 },
      );
    }

    const cookieStore = cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json({ message: 'Autenticação necessária' }, { status: 401 });
    }

    const apiUrl = `${config.api.url}${endpoint}`;
    const acceptType = CONTENT_TYPES[type];

    const response = await fetch(apiUrl, {
      headers: {
        Accept: acceptType,
        Authorization: `Bearer ${decodeURIComponent(token)}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(errorText);
    }

    const filename =
      customFilename || `${endpoint.split('/').filter(Boolean).pop() || 'export'}.${type}`;

    return new NextResponse(await response.blob(), {
      headers: {
        'Content-Type': acceptType,
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
      },
    });
  } catch (error) {
    console.error('[Export Route Error]', error);
    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : 'Ocorreu um erro durante a exportação',
      },
      { status: 500 },
    );
  }
}
