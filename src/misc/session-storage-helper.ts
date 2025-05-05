/**
 * Tipos permitidos para valores armazenados no sessionStorage.
 * Inclui tipos primitivos e objetos que podem ser serializados em JSON.
 */
type StorageValue = string | number | boolean | object | null;

/**
 * Helper utilitário para facilitar a manipulação de dados no sessionStorage.
 * Oferece métodos seguros para `set`, `get`, `remove` e `clear` com suporte à tipagem e tratamento de erros.
 */
const sessionStorageHelper = {
  /**
   * Salva um valor no sessionStorage, serializando-o como JSON.
   *
   * @param key - A chave sob a qual o valor será armazenado.
   * @param value - O valor a ser armazenado. Pode ser string, número, booleano, objeto ou null.
   */
  set<T extends StorageValue>(key: string, value: T): void {
    try {
      const serialized = JSON.stringify(value);
      sessionStorage.setItem(key, serialized);
    } catch (error) {
      console.error(`Erro ao salvar no sessionStorage: ${error}`);
    }
  },

  /**
   * Recupera e desserializa um valor armazenado no sessionStorage.
   *
   * @param key - A chave do item a ser recuperado.
   * @returns O valor armazenado (já desserializado) ou `null` se não existir ou em caso de erro.
   */
  get<T extends StorageValue>(key: string): T | null {
    try {
      const item = sessionStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : null;
    } catch (error) {
      console.error(`Erro ao ler do sessionStorage: ${error}`);
      return null;
    }
  },

  /**
   * Remove um item específico do sessionStorage pela chave.
   *
   * @param key - A chave do item a ser removido.
   */
  remove(key: string): void {
    try {
      sessionStorage.removeItem(key);
    } catch (error) {
      console.error(`Erro ao remover do sessionStorage: ${error}`);
    }
  },

  /**
   * Limpa todos os dados armazenados no sessionStorage.
   * Use com cautela, pois remove todos os itens salvos.
   */
  clear(): void {
    try {
      sessionStorage.clear();
    } catch (error) {
      console.error(`Erro ao limpar o sessionStorage: ${error}`);
    }
  },
};

export default sessionStorageHelper;
