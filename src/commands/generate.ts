import { configManager } from "../config";
import { generateResponse } from "../providers/modelClient";
import { CaseType, NameType } from "../types";
import { aiGenerateNamePrompt } from "../utils/ai-prompts";
import chalk from "chalk";
import inquirer from "inquirer";
import ora from "ora";

export async function generateName(
  description: string,
  options: { type?: NameType; count?: number; case?: CaseType }
) {
  if (!(await configManager.exists())) {
    console.log(chalk.yellow("⚠️  No configuration found!"));
    console.log(chalk.blue('Please run "namora config" to set up first.\n'));
    return;
  }

  let nameType: NameType = "variable";
  let nameCount: number = 0;
  let nameCase: CaseType = "camelCase";

  // Get name type by flag
  if (options.type) {
    const nameTypes = ["variable", "function", "class", "constant"];
    if (!nameTypes.includes(options.type)) {
      console.log(
        chalk.red(
          "Invalid name type! Must be one of: variable, function, class, constant."
        )
      );
      process.exit(1);
    }

    nameType = options.type;
  }

  // Get number of names by flag
  if (options.count) {
    if (
      typeof options.count !== "number" ||
      options.count < 1 ||
      options.count > 10
    ) {
      console.log(chalk.red("Number of suggestions must be between 1 and 10."));

      process.exit(1);
    }

    nameCount = options.count;
  }

  // Get name case by flag
  if (options.case) {
    const caseTypes: any = {
      camel: "camelCase",
      snake: "snake_case",
      pascal: "PascalCase",
      kebab: "kebab-case",
      upper: "UPPER_CASE",
    };

    // const caseTypeIndex = caseTypes.findIndex((type) => type === options.type);

    let caseT: CaseType | null = null;
    for (let type in caseTypes) {
      if (type === options.case) {
        caseT = caseTypes[type];
      }
    }

    if (!caseT) {
      console.log(
        chalk.red(
          "Invalid case type! Must be one of: camel, snake, pascal, kebab, upper."
        )
      );

      process.exit(1);
    }

    nameCase = caseT;
  }

  if (!description) {
    const { inputDescription } = await inquirer.prompt({
      type: "input",
      name: "inputDescription",
      message: "What should this name represent?",
      validate: (input: string) => {
        if (input.trim().length < 3)
          return "Please provide a description with at least 3 characters";

        return true;
      },
    });

    description = inputDescription;
  }

  if (!options.type) {
    const { nameTypeInput } = await inquirer.prompt({
      type: "list",
      name: "nameTypeInput",
      message: "Select name type",
      choices: [
        { name: "variable", value: "variable" },
        { name: "constant", value: "constant" },
        { name: "function", value: "function" },
        { name: "class", value: "class" },
      ],
    });

    nameType = nameTypeInput;
  }

  const appConfig = await configManager.get();

  const config = {
    baseUrl:
      appConfig?.provider === "ollama"
        ? appConfig?.ollamaUrl || "http://localhost:11434"
        : appConfig?.baseUrl || "https://api.openai.com/v1",
    model: appConfig?.model || "",
    apiKey: appConfig?.apiKey,
  };

  const spinner = ora("Generating name suggestions...").start();

  const name = await generateResponse(config, [
    {
      role: "assistant",
      content: aiGenerateNamePrompt({
        description,
        count: nameCount ? nameCount : appConfig?.defaultCount || 3,
        caseType: options.case
          ? nameCase
          : appConfig?.defaultCase || "camelCase",
        nameType: nameType,
      }),
    },
    { role: "user", content: description },
  ]);

  spinner.succeed(' Generation successful!')
  console.log(chalk.green("Results are: \n"));
  console.log(name);
}
