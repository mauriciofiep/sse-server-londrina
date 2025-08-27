/**
 * API Route: Firmware Checksum Calculator
 * =======================================
 *
 * Esta API calcula checksums CRC-32 para arquivos de firmware usando um script
 * Python compartilhado entre frontend e backend para garantir consistência.
 *
 * ENDPOINT: POST /api/firmware/checksum
 *
 * COMO FUNCIONA:
 * =============
 * 1. Recebe arquivo via FormData
 * 2. Salva temporariamente em /tmp com UUID único
 * 3. Executa script Python scripts/crc32_calculator.py
 * 4. Retorna JSON com 3 tipos de checksum
 * 5. Remove arquivo temporário automaticamente
 *
 * EXEMPLO DE USO:
 * ==============
 * ```javascript
 * const formData = new FormData();
 * formData.append('file', fileInput.files[0]);
 *
 * const response = await fetch('/api/firmware/checksum', {
 *   method: 'POST',
 *   body: formData
 * });
 *
 * const data = await response.json();
 * console.log(data.checksums.reflected_big_endian);
 * ```
 *
 * FORMATO DE RESPOSTA:
 * ===================
 * ```json
 * {
 *   "success": true,
 *   "checksums": {
 *     "reflected_big_endian": "ABCD1234",
 *     "reflected_little_endian": "34127DAB",
 *     "non_reflected_big_endian": "EFGH5678"
 *   },
 *   "filename": "firmware.bin",
 *   "size": 102400
 * }
 * ```
 *
 * DEPENDÊNCIAS:
 * ============
 * - Python 3 instalado no servidor
 * - Script scripts/crc32_calculator.py disponível
 * - Permissão de escrita em /tmp
 * - Biblioteca uuid para nomes únicos de arquivos
 *
 * SEGURANÇA:
 * ==========
 * - Arquivos temporários são sempre removidos após o processamento
 * - Nomes únicos previnem conflitos entre requisições simultâneas
 * - Validação de presença do arquivo antes do processamento
 * - Tratamento de erros para casos de falha do Python
 */

import { exec } from 'child_process';
import { unlink, writeFile } from 'fs/promises';
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { promisify } from 'util';
import { v4 as uuidv4 } from 'uuid';

const execAsync = promisify(exec);

/**
 * Handler principal da API - processa requisições POST
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Extrair arquivo do FormData
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'Arquivo não encontrado na requisição' }, { status: 400 });
    }

    // 2. Criar arquivo temporário com nome único
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const tempFileName = `${uuidv4()}_${file.name}`;
    const tempFilePath = path.join('/tmp', tempFileName);

    await writeFile(tempFilePath, buffer);

    try {
      // 3. Executar script Python para calcular checksums
      const scriptPath = path.join(process.cwd(), 'scripts/crc32_calculator.py');
      const { stdout } = await execAsync(`python3 "${scriptPath}" "${tempFilePath}"`);

      // 4. Parse do resultado JSON retornado pelo Python
      const checksums = JSON.parse(stdout.trim());

      // 5. Retornar resultado estruturado
      return NextResponse.json({
        success: true,
        checksums,
        filename: file.name,
        size: file.size,
      });
    } finally {
      // 6. SEMPRE limpar arquivo temporário (mesmo em caso de erro)
      await unlink(tempFilePath);
    }
  } catch (error) {
    // Log detalhado para debugging
    console.error('Erro ao calcular checksum:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor ao calcular checksum',
      },
      { status: 500 },
    );
  }
}
