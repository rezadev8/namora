export type CaseType = 'camelCase' | 'snake_case' | 'PascalCase' | 'kebab-case' | 'UPPER_CASE';

export type NameType = 'variable' | 'function' | 'class' | 'constant';

export type Provider = 'ollama' | 'openai';

export interface AppConfig {
  // common configs
  defaultCase: CaseType;
  defaultCount: number;
  // AI config
  provider: Provider;
  model: string;
  apiKey?: string;
  // Ollama config
  ollamaUrl?: string;
  baseUrl?:string
}

export interface OllamaModel {
  name: string;
  size: string;
  modified: string;
}

export interface OllamaListResponse {
  models: OllamaModel[];
}