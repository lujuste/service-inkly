export abstract class PasswordHasherPort {
  abstract hash(plainText: string): Promise<string>;

  /**
   * Quando hash for null, a implementação ainda deve executar uma comparação
   * de custo equivalente e retornar false.
   */
  abstract verify(plainText: string, hash: string | null): Promise<boolean>;
}
