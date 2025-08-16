import { promises as fs } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { AppConfig } from '../types';

class ConfigManager {
  private configPath: string;

  constructor() {
    this.configPath = join(homedir(), '.namora-cli-config.json');
  }

  public async get(): Promise<AppConfig | null> {
    try {
      const data = await fs.readFile(this.configPath, 'utf-8');
      const config = JSON.parse(data) as AppConfig;
      
      // Validate required fields
      const requiredFields: (keyof AppConfig)[] = ['defaultCase', 'defaultCount', 'provider', 'model'];
      for (const field of requiredFields) {
        if (config[field] === undefined) {
          return null;
        }
      }
      
      return config;
    } catch {
      return null;
    }
  }

  public async set(config: AppConfig): Promise<void> {
    const data = JSON.stringify(config, null, 2);
    await fs.writeFile(this.configPath, data, 'utf-8');
  }

  public async update(updates: Partial<AppConfig>): Promise<void> {
    const currentConfig = await this.get();
    if (currentConfig) {
      const updatedConfig = { ...currentConfig, ...updates };
      await this.set(updatedConfig);
    }
  }

  public async clear(): Promise<void> {
    try {
      await fs.unlink(this.configPath);
    } catch {
      // File doesn't exist, ignore
    }
  }

  public getConfigPath(): string {
    return this.configPath;
  }

  public async exists(): Promise<boolean> {
    const config = await this.get();
    return config !== null;
  }
}

export const configManager = new ConfigManager();