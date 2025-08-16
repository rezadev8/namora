import inquirer from "inquirer";
import chalk from "chalk";
import { CaseType, Provider } from "../types";
import { validateApiKey, validateUrl } from "./validation";
import { getOllamaModels, isOllamaRunning } from "./ollama";

export async function promptForCaseType(): Promise<CaseType> {
  const { caseType } = await inquirer.prompt([
    {
      type: "list",
      name: "caseType",
      message: "Select your default case type:",
      choices: [
        { name: "camelCase (myVariable)", value: "camelCase" },
        { name: "snake_case (my_variable)", value: "snake_case" },
        { name: "PascalCase (MyVariable)", value: "PascalCase" },
        { name: "kebab-case (my-variable)", value: "kebab-case" },
        { name: "UPPER_CASE (MY_VARIABLE)", value: "UPPER_CASE" },
      ],
    },
  ]);
  return caseType;
}

export async function promptForDefaultCount(): Promise<number> {
  const { count } = await inquirer.prompt([
    {
      type: "number",
      name: "count",
      message: "How many name suggestions do you want by default?",
      default: 3,
      validate: (input: number) => {
        if (!Number.isInteger(input) || input < 1 || input > 10) {
          return "Please enter a number between 1 and 10";
        }
        return true;
      },
    },
  ]);
  return count;
}

export async function promptForProvider(): Promise<Provider> {
  const { provider } = await inquirer.prompt([
    {
      type: "list",
      name: "provider",
      message: "Select your AI provider:",
      choices: [
        { name: "Ollama (Local)", value: "ollama" },
        { name: "OpenAI (Cloud)", value: "openai" },
      ],
    },
  ]);
  return provider;
}

export async function promptForOpenAIConfig(): Promise<{
  apiKey: string;
  model: string;
  baseUrl:string
}> {
  const { baseUrl } = await inquirer.prompt([
    {
      type: "input",
      name: "baseUrl",
      message: "Enter base URL:",
      default: "https://api.openai.com/v1",
      validate: (input: string) => {
        if (!validateUrl(input)) {
          return "Please enter a valid URL";
        }
        return true;
      },
    },
  ]);

  const { apiKey } = await inquirer.prompt([
    {
      type: "password",
      name: "apiKey",
      message: "Enter your API key:",
      validate: (input: string) => {
        if (!validateApiKey(input)) {
          return "API key cannot be empty";
        }
        return true;
      },
    },
  ]);

  const { model } = await inquirer.prompt([
    {
      type: "list",
      name: "model",
      message: "Select OpenAI model:",
      default: "gpt-4o",
      choices: [
        { name: "GPT-5", value: "gpt-5" },
        { name: "GPT-5 mini", value: "gpt-5-mini" },
        { name: "GPT-5 nano", value: "gpt-5-nano" },
        { name: "GPT-4.1", value: "gpt-4.1" },
        { name: "GPT-4.1 nano", value: "gpt-4.1-nano" },
        { name: "o4-mini", value: "o4-mini" },
      ],
    },
  ]);

  return { apiKey, model , baseUrl };
}

export async function promptForOllamaConfig(): Promise<{
  model: string;
  ollamaUrl: string;
}> {
  const { ollamaUrl } = await inquirer.prompt([
    {
      type: "input",
      name: "ollamaUrl",
      message: "Enter Ollama URL:",
      default: "http://localhost:11434",
      validate: (input: string) => {
        if (!validateUrl(input)) {
          return "Please enter a valid URL";
        }
        return true;
      },
    },
  ]);

  console.log(chalk.yellow("Checking Ollama connection..."));

  if (!(await isOllamaRunning(ollamaUrl))) {
    throw new Error(
      `Cannot connect to Ollama at ${ollamaUrl}. Make sure Ollama is running.`
    );
  }

  console.log(chalk.yellow("Fetching available models..."));

  const models = await getOllamaModels(ollamaUrl);

  if (models.length === 0) {
    throw new Error(
      'No models found in Ollama. Please install a model first using "ollama pull <model-name>"'
    );
  }

  const { model } = await inquirer.prompt([
    {
      type: "list",
      name: "model",
      message: "Select Ollama model:",
      choices: models.map((modelName) => ({
        name: modelName,
        value: modelName,
      })),
    },
  ]);

  return { model, ollamaUrl };
}
