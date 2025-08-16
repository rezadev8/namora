import chalk from "chalk";
import ora from "ora";
import { configManager } from "../config";
import { AppConfig } from "../types";
import { isOllamaInstalled } from "../utils/ollama";
import {
  promptForCaseType,
  promptForDefaultCount,
  promptForProvider,
  promptForOpenAIConfig,
  promptForOllamaConfig,
} from "../utils/prompts";

export async function runInitialConfig(): Promise<void> {
  console.log(chalk.blue.bold("\n🚀 Welcome to Namora CLI!\n"));
  console.log(chalk.gray("Let's set up your configuration...\n"));

  try {
    // Get default case type
    const defaultCase = await promptForCaseType();

    // Get default count
    const defaultCount = await promptForDefaultCount();

    // Get AI provider
    const provider = await promptForProvider();

    let config: AppConfig;

    if (provider === "openai") {
      const { apiKey, model, baseUrl } = await promptForOpenAIConfig();
      config = {
        defaultCase,
        defaultCount,
        provider,
        model,
        apiKey,
        baseUrl,
      };
    } else {
      // Ollama provider
      const spinner = ora("Checking if Ollama is installed...").start();

      const ollamaInstalled = await isOllamaInstalled();

      if (!ollamaInstalled) {
        spinner.fail();
        console.log(chalk.red("\n❌ Ollama is not installed on your system!"));
        console.log(chalk.yellow("\nPlease install Ollama first:"));
        console.log(chalk.blue("• Visit: https://ollama.com"));
        process.exit(1);
      }

      spinner.succeed(" Ollama is installed");

      const { model, ollamaUrl } = await promptForOllamaConfig();
      config = {
        defaultCase,
        defaultCount,
        provider,
        model,
        ollamaUrl,
      };
    }

    // Save configuration
    await configManager.set(config);

    console.log(chalk.green.bold("\n✅ Configuration saved successfully!\n"));
    console.log(
      chalk.gray(`Config file location: ${configManager.getConfigPath()}\n`)
    );
    console.log(
      chalk.blue('You can now use "namora" command to generate names!\n')
    );
  } catch (error) {
    console.log(
      chalk.red(
        `\n❌ Configuration failed: ${error instanceof Error ? error.message : "Unknown error"}\n`
      )
    );
    process.exit(1);
  }
}

export async function showConfig(): Promise<void> {
  const config = await configManager.get();

  if (!config) {
    console.log(
      chalk.yellow('No configuration found. Run "namora config" to set up.')
    );
    return;
  }

  console.log(chalk.blue.bold("\n📋 Current Configuration:\n"));
  console.log(chalk.cyan("Default Case:"), config.defaultCase);
  console.log(chalk.cyan("Default Count:"), config.defaultCount);
  console.log(chalk.cyan("Provider:"), config.provider);
  console.log(chalk.cyan("Model:"), config.model);

  if (config.provider === "openai") {
    console.log(
      chalk.cyan("API Key:"),
      config.apiKey ? "***hidden***" : "Not set"
    );
  } else {
    console.log(
      chalk.cyan("Ollama URL:"),
      config.ollamaUrl || "http://localhost:11434"
    );
  }

  console.log(chalk.gray(`\nConfig file: ${configManager.getConfigPath()}\n`));
}

export async function resetConfig(): Promise<void> {
  await configManager.clear();
  console.log(chalk.green("✅ Configuration reset successfully!"));
  console.log(chalk.yellow('Run "namora config" to set up again.\n'));
}
