// app/api/export/route.ts

import { cookies } from 'next/headers';
export const dynamic = 'force-dynamic';
// Se não precisar ler nada do request, pode omitir o parâmetro
export async function GET() {
  try {
    const cookieStore = cookies();
    const storedToken = cookieStore.get('token')?.value;

    if (!storedToken) {
      return new Response(JSON.stringify({ message: 'Token não encontrado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const token = decodeURIComponent(storedToken);

    const response = await fetch(
      (process.env.NEXT_PUBLIC_API_URL as string) + '/remote-management-module/export',
      {
        method: 'GET',
        headers: {
          Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      // Retorne um erro (HTTP 400, 500 etc.)
      return new Response(JSON.stringify({ message: 'Erro ao buscar XLSX' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 2. Obter a resposta binária (arrayBuffer)
    const arrayBuffer = await response.arrayBuffer();

    // 3. Retornar como `new Response(...)` para o client
    //    Content-Type deve ser o do Excel
    return new Response(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        // Pra forçar download, você pode incluir Content-Disposition também:
        'Content-Disposition': 'attachment; filename="modulos.xlsx"',
      },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ message: 'Erro interno ao exportar arquivo' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
