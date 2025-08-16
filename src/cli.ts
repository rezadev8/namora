import { Command } from "commander";
import chalk from "chalk";
import { runInitialConfig, showConfig, resetConfig } from "./commands/config";
import { generateName } from "./commands/generate";

const program = new Command();

program
  .name("namora")
  .description(
    "AI-powered CLI tool for generating variable, function, class, and constant names"
  )
  .version("1.0.0");

// Config command
program
  .command("config")
  .description("Set up or update configuration")
  .action(async () => {
    await runInitialConfig();
  });

// Show config command
program
  .command("config:show")
  .description("Show current configuration")
  .action(async () => {
    await showConfig();
  });

// Reset config command
program
  .command("config:reset")
  .description("Reset configuration")
  .action(async () => {
    await resetConfig();
  });

// Main command (generate names)
program
  .argument("[description]", "Description of what you want to name")
  .option(
    "-t, --type <type>",
    "Type of name (variable, function, class, constant)"
  )
  .option("-c, --count <number>", "Number of suggestions", parseInt)
  .option(
    "--case <case>",
    "Case type override (camel, snake, pascal, kebab, upper)"
  )
  .action(generateName);

// Handle unknown commands
program.on("command:*", () => {
  console.log(chalk.red("Unknown command. Use --help for available commands."));
  process.exit(1);
});

// Show help when no command is provided
// if (!process.argv.slice(2).length) {
//   program.outputHelp();
// }

export { program };
