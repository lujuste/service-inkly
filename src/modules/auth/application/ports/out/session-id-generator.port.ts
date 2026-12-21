export interface GeneratedSessionId {
  readonly id: string;
  readonly hash: string;
}

export abstract class SessionIdGeneratorPort {
  abstract generate(): GeneratedSessionId;
  abstract hash(id: string): string;
}
