import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { Config, Provider } from '../types';

/**
 * 获取配置文件目录
 */
export function getConfigDir(): string {
    return path.join(os.homedir(), '.cmm');
}

/**
 * 获取配置文件路径
 */
export function getConfigPath(): string {
    return path.join(getConfigDir(), 'config.json');
}

/**
 * 生成示例配置
 */
export function getSampleConfig(): Config {
    return {
        version: '1.0.0',
        currentProvider: 'anthropic',
        providers: {
            anthropic: {
                name: 'Anthropic Official',
                baseUrl: 'https://api.anthropic.com',
                apiKey: 'your-anthropic-api-key-here',
                model: 'claude-sonnet-4-20250514',
                defaultOpusModel: 'claude-opus-4-20250514',
                defaultSonnetModel: 'claude-sonnet-4-20250514',
                defaultHaikuModel: 'claude-haiku-3-5-20241022',
                smallFastModel: 'claude-haiku-3-5-20241022',
                subagentModel: 'claude-sonnet-4-20250514',
                maxOutputTokens: 16000,
            },
            openrouter: {
                name: 'OpenRouter',
                baseUrl: 'https://openrouter.ai/api/v1',
                apiKey: 'your-openrouter-api-key-here',
                model: 'anthropic/claude-sonnet-4',
                defaultOpusModel: 'anthropic/claude-opus-4',
                defaultSonnetModel: 'anthropic/claude-sonnet-4',
                defaultHaikuModel: 'anthropic/claude-3.5-haiku',
                smallFastModel: 'anthropic/claude-3.5-haiku',
            },
            deepseek: {
                name: 'DeepSeek',
                baseUrl: 'https://api.deepseek.com',
                apiKey: 'your-deepseek-api-key-here',
                model: 'deepseek-chat',
            },
        },
    };
}

/**
 * 检查配置文件是否存在
 */
export function configExists(): boolean {
    return fs.existsSync(getConfigPath());
}

/**
 * 读取配置文件
 */
export function readConfig(): Config {
    const configPath = getConfigPath();
    if (!fs.existsSync(configPath)) {
        throw new Error(`配置文件不存在，请先运行 'cmm init' 初始化配置`);
    }
    const content = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(content) as Config;
}

/**
 * 写入配置文件
 */
export function writeConfig(config: Config): void {
    const configDir = getConfigDir();
    if (!fs.existsSync(configDir)) {
        fs.mkdirSync(configDir, { recursive: true });
    }
    const configPath = getConfigPath();
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
}

/**
 * 初始化配置文件
 */
export function initConfig(): { created: boolean; path: string } {
    const configPath = getConfigPath();
    const exists = fs.existsSync(configPath);

    if (!exists) {
        writeConfig(getSampleConfig());
        return { created: true, path: configPath };
    }

    return { created: false, path: configPath };
}

/**
 * 获取供应商列表
 */
export function getProviders(): { id: string; provider: Provider }[] {
    const config = readConfig();
    return Object.entries(config.providers).map(([id, provider]) => ({
        id,
        provider,
    }));
}

/**
 * 获取指定供应商
 */
export function getProvider(id: string): Provider | undefined {
    const config = readConfig();
    return config.providers[id];
}

/**
 * 更新当前供应商
 */
export function setCurrentProvider(id: string): void {
    const config = readConfig();
    if (!config.providers[id]) {
        throw new Error(`供应商 '${id}' 不存在`);
    }
    config.currentProvider = id;
    writeConfig(config);
}
