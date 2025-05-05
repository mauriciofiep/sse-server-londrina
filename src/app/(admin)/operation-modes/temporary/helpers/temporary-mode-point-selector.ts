import sessionStorageHelper from '~/misc/session-storage-helper';

/**
 * Chave usada para armazenar os IDs dos pontos de iluminação pública
 * selecionados para modos de operação temporários.
 */
const STORAGE_KEY = 'public_lighting_point_ids';

/**
 * Helper responsável por gerenciar os IDs dos pontos de iluminação pública
 * selecionados no mapa, com o objetivo de criar modos de operação temporários.
 *
 * Funciona como uma interface dedicada para leitura, escrita e remoção
 * dos dados no `sessionStorage`, encapsulando a lógica e padronizando o uso da chave.
 */
const TemporaryModePointSelector = {
  /**
   * Armazena os IDs dos pontos de iluminação no sessionStorage.
   *
   * @param ids - Array de números representando os IDs dos pontos selecionados.
   */
  set(ids: number[]) {
    if (!Array.isArray(ids)) return;
    sessionStorageHelper.set(STORAGE_KEY, ids);
  },

  /**
   * Recupera os IDs armazenados no sessionStorage.
   *
   * @returns Um array de números com os IDs dos pontos armazenados.
   *          Retorna um array vazio se nenhum dado válido for encontrado.
   */
  get(): number[] {
    const value = sessionStorageHelper.get(STORAGE_KEY);
    return Array.isArray(value) ? value : [];
  },

  /**
   * Remove os IDs armazenados do sessionStorage.
   * Deve ser chamado após o uso dos dados, como após o cadastro.
   */
  clear() {
    sessionStorageHelper.remove(STORAGE_KEY);
  },
};

export default TemporaryModePointSelector;
