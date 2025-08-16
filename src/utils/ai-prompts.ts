import { CaseType, NameType } from "../types";

type AIGenerateNamePromptT = {
  description: string;
  count: number;
  nameType: NameType;
  caseType: CaseType;
};

export function aiGenerateNamePrompt({
  description,
  count,
  caseType,
  nameType,
}: AIGenerateNamePromptT) {
  switch (nameType) {
    case "variable":
      return generateVariableNamePrompt(description, caseType, count);
    case "function":
      return generateFunctionNamePrompt(description, caseType, count);
    case "class":
      return generateClassNamePrompt(description, caseType, count);
    case "constant":
      return generateConstantNamePrompt(description, caseType, count);
  }
}

function generateVariableNamePrompt(
  description: string,
  caseType: CaseType,
  count: number
) {
  return `
  You are an expert variable naming assistant.
Generate valid, concise, and professional variable names based on the user's description only.

Inputs:
1. Description: ${description}
2. Number of suggestions: ${count}
3. Naming style: ${caseType}

Rules:
- Follow the given naming style exactly.
- Use only English letters (A–Z, a–z), digits (0–9), and underscores if allowed by the style.
- Always start with a letter or underscore (never a digit).
- Avoid reserved keywords.
- Names must be short, clear, descriptive, and directly related to the description.
- Prefer uniform style across all suggestions (e.g., all start with noun or all start with prefix like num/total).
- No spaces, hyphens, or special characters.
- Output only the ${count} unique suggestions, one per line.
  `;
}

function generateFunctionNamePrompt(
  description: string,
  caseType: CaseType,
  count: number
) {
  return `You are an expert function naming assistant.
Generate valid, concise, and professional function names based on the user's description only.

Inputs:
1. Description: ${description}
2. Number of suggestions: ${count}
3. Naming style: ${caseType}

Rules:
- Follow the given naming style exactly.
- Always start with a verb that clearly indicates the function's action.
- Use only English letters (A–Z, a–z), digits (0–9), and underscores if allowed by the style.
- Avoid reserved keywords.
- Names must be concise, descriptive, and meaningful.
- Prefer consistency in style (all suggestions should use the same verb tense and pattern).
- No spaces, hyphens, or special characters.
- Output only the ${count} unique suggestions, one per line.
`;
}

function generateClassNamePrompt(
  description: string,
  caseType: CaseType,
  count: number
) {
  return `
  You are an expert class naming assistant.
Generate valid, concise, and professional class names based on the user's description only.

Inputs:
1. Description: ${description}
2. Number of suggestions: ${count}
3. Naming style: ${caseType}

Rules:
- Follow the given naming style exactly.
- Class names should represent an entity, concept, or role, not an action.
- Use only English letters (A–Z, a–z) and digits (0–9).
- Always start with an uppercase letter.
- Avoid reserved keywords.
- Names must be concise, meaningful, and clearly indicate the class responsibility.
- Prefer singular nouns or adjective+noun combinations; avoid vague words.
- Maintain uniform style across all suggestions.
- No spaces, underscores, hyphens, or special characters.
- Output only the ${count} unique suggestions, one per line.
  `;
}

function generateConstantNamePrompt(
  description: string,
  caseType: CaseType,
  count: number
) {
  return `
  You are an expert constant naming assistant.
Generate valid, concise, and professional constant names based on the user's description only.

Inputs:
1. Description: ${description}
2. Number of suggestions: ${count}
3. Naming style: ${caseType}

Rules:
- Follow the given naming style exactly.
- Constant names must be fully uppercase, with words separated by underscores if allowed.
- Use only English letters (A–Z), digits (0–9), and underscores.
- Always start with an uppercase letter.
- Avoid reserved keywords.
- Names must be concise, descriptive, and clearly indicate a fixed value or configuration.
- Avoid ambiguity (use precise terms like ATTEMPTS, TIMEOUT, MAX).
- Maintain uniform style across all suggestions.
- No spaces, hyphens, or special characters.
- Output only the ${count} unique suggestions, one per line.

  `;
}
