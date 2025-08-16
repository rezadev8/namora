import { CaseType, Provider } from '../types';

export const CASE_TYPES: CaseType[] = [
  'camelCase',
  'snake_case', 
  'PascalCase',
  'kebab-case',
  'UPPER_CASE'
];

export const PROVIDERS: Provider[] = ['ollama', 'openai'];

export function isValidCaseType(caseType: string): caseType is CaseType {
  return CASE_TYPES.includes(caseType as CaseType);
}

export function isValidProvider(provider: string): provider is Provider {
  return PROVIDERS.includes(provider as Provider);
}

export function validateApiKey(apiKey: string): boolean {
  return apiKey.trim().length > 0;
}

export function validateModel(model: string): boolean {
  return model.trim().length > 0;
}

export function validateCount(count: number): boolean {
  return count > 0 && count <= 10;
}

export function validateOllamaUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}