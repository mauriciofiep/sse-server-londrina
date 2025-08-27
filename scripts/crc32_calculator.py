"""
CRC-32 Calculator for Firmware Files
=====================================

Este script calcula checksums CRC-32 para arquivos de firmware usando algoritmos 
reflected e non-reflected, seguindo especificações da empresa.

IMPORTANTE - CONTRATO DA API:
============================
Se este arquivo for alterado, o novo script DEVE:

1. Aceitar exatamente UM argumento de linha de comando (caminho do arquivo)
   Exemplo: python3 crc32_calculator.py /caminho/para/arquivo.bin

2. Retornar APENAS um JSON válido via stdout no formato:
   {
     "reflected_big_endian": "XXXXXXXX",
     "reflected_little_endian": "XXXXXXXX", 
     "non_reflected_big_endian": "XXXXXXXX"
   }

3. NÃO imprimir outras mensagens no stdout (usar stderr para logs/erros)

4. Retornar exit code 0 para sucesso, != 0 para erro

5. Valores dos checksums devem ser strings hexadecimais MAIÚSCULAS de 8 caracteres

PARA DESENVOLVEDORES:
====================
- Este script é chamado pela API Next.js em src/app/api/firmware/checksum/route.ts
- Qualquer mudança no formato de output quebra a integração frontend/backend
- Testes devem ser feitos com arquivos reais antes do deploy
"""

import sys
from zlib import crc32

# --- REFLECTED: zlib.crc32  ---
def calculate_crc32_reflected(file_path):
    """
    Calcula CRC-32 usando algoritmo reflected (padrão zlib).
    Lê o arquivo em chunks de 4KB para eficiência com arquivos grandes.
    """
    crc = 0
    with open(file_path, "rb") as f:
        while chunk := f.read(4096):
            crc = crc32(chunk, crc)
    return crc & 0xFFFFFFFF

def format_crc_big_endian(crc_value):
    """Formata CRC como string hexadecimal Big Endian (8 chars maiúsculos)"""
    return f"{crc_value:08X}"

def format_crc_little_endian(crc_value):
    """Formata CRC como string hexadecimal Little Endian (8 chars maiúsculos)"""
    return crc_value.to_bytes(4, 'big')[::-1].hex().upper()

def calculate_crc32_non_reflected(file_path):
    """
    Calcula CRC-32 usando algoritmo non-reflected (manual bit a bit).
    Implementação customizada conforme especificações da empresa.
    """
    POLY = 0x04C11DB7  # Polinômio CRC-32
    crc = 0xFFFFFFFF   # Valor inicial

    with open(file_path, "rb") as f:
        while byte := f.read(1):
            b = byte[0]
            crc ^= b << 24  # XOR byte na posição mais significativa
            for _ in range(8):  # Processa cada bit
                if crc & 0x80000000:
                    crc = (crc << 1) ^ POLY
                else:
                    crc <<= 1
                crc &= 0xFFFFFFFF  # Mantém resultado em 32 bits

    return crc ^ 0xFFFFFFFF  # XOR final de inversão


if __name__ == "__main__":
    # Validação de argumentos
    if len(sys.argv) != 2:
        print("Usage: python crc32_calculator.py <file_path>", file=sys.stderr)
        sys.exit(1)
    
    file_path = sys.argv[1]
    
    try:
        # Calcula checksums usando ambos os algoritmos
        crc_reflected = calculate_crc32_reflected(file_path)
        reflected_big = format_crc_big_endian(crc_reflected)
        reflected_little = format_crc_little_endian(crc_reflected)
        
        crc_non_reflected = calculate_crc32_non_reflected(file_path)
        non_reflected_big = format_crc_big_endian(crc_non_reflected)
        
        # Prepara resultado no formato esperado pela API
        import json
        result = {
            "reflected_big_endian": reflected_big,
            "reflected_little_endian": reflected_little,
            "non_reflected_big_endian": non_reflected_big
        }
        
        # Output APENAS o JSON (stdout limpo para parsing)
        print(json.dumps(result))
        
    except FileNotFoundError:
        print(f"Erro: Arquivo '{file_path}' não encontrado", file=sys.stderr)
        sys.exit(2)
    except PermissionError:
        print(f"Erro: Sem permissão para ler '{file_path}'", file=sys.stderr)
        sys.exit(3)
    except Exception as e:
        print(f"Erro inesperado: {e}", file=sys.stderr)
        sys.exit(4)
