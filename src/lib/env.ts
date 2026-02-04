import { Provider, EnvVars } from '../types';
import * as os from 'os';

/**
 * 将供应商配置转换为环境变量对象
 */
export function providerToEnvVars(provider: Provider): EnvVars {
    const env: EnvVars = {
        ANTHROPIC_AUTH_TOKEN: provider.apiKey,
        ANTHROPIC_BASE_URL: provider.baseUrl,
        ANTHROPIC_MODEL: provider.model,
    };

    if (provider.defaultOpusModel) {
        env.ANTHROPIC_DEFAULT_OPUS_MODEL = provider.defaultOpusModel;
    }
    if (provider.defaultSonnetModel) {
        env.ANTHROPIC_DEFAULT_SONNET_MODEL = provider.defaultSonnetModel;
    }
    if (provider.defaultHaikuModel) {
        env.ANTHROPIC_DEFAULT_HAIKU_MODEL = provider.defaultHaikuModel;
    }
    if (provider.smallFastModel) {
        env.ANTHROPIC_SMALL_FAST_MODEL = provider.smallFastModel;
    }
    if (provider.subagentModel) {
        env.CLAUDE_CODE_SUBAGENT_MODEL = provider.subagentModel;
    }
    if (provider.maxOutputTokens) {
        env.CLAUDE_CODE_MAX_OUTPUT_TOKENS = String(provider.maxOutputTokens);
    }

    return env;
}

/**
 * 生成设置环境变量的 shell 脚本 (用于 eval)
 */
export function generateEnvScript(provider: Provider): string {
    const envVars = providerToEnvVars(provider);
    const isWindows = os.platform() === 'win32';
    const lines: string[] = [];

    for (const [key, value] of Object.entries(envVars)) {
        if (value !== undefined) {
            if (isWindows) {
                // PowerShell 格式
                lines.push(`$env:${key}="${value}"`);
            } else {
                // Bash/Zsh 格式
                lines.push(`export ${key}="${value}"`);
            }
        }
    }

    return lines.join(isWindows ? '; ' : '\n');
}

/**
 * 生成启动 Claude Code 的命令 (带环境变量)
 */
export function generateClaudeCodeCommand(provider: Provider): string {
    const envVars = providerToEnvVars(provider);
    const isWindows = os.platform() === 'win32';

    if (isWindows) {
        // PowerShell: 设置环境变量然后启动 claude
        const envLines = Object.entries(envVars)
            .filter(([_, value]) => value !== undefined)
            .map(([key, value]) => `$env:${key}="${value}"`)
            .join('; ');
        return `${envLines}; claude`;
    } else {
        // Bash: 使用 env 命令或 export
        const envPairs = Object.entries(envVars)
            .filter(([_, value]) => value !== undefined)
            .map(([key, value]) => `${key}="${value}"`)
            .join(' ');
        return `${envPairs} claude`;
    }
}

/**
 * 获取当前已设置的 Claude 相关环境变量
 */
export function getCurrentEnvVars(): Partial<EnvVars> {
    const keys: (keyof EnvVars)[] = [
        'ANTHROPIC_AUTH_TOKEN',
        'ANTHROPIC_BASE_URL',
        'ANTHROPIC_MODEL',
        'ANTHROPIC_DEFAULT_OPUS_MODEL',
        'ANTHROPIC_DEFAULT_SONNET_MODEL',
        'ANTHROPIC_DEFAULT_HAIKU_MODEL',
        'ANTHROPIC_SMALL_FAST_MODEL',
        'CLAUDE_CODE_SUBAGENT_MODEL',
        'CLAUDE_CODE_MAX_OUTPUT_TOKENS',
    ];

    const result: Partial<EnvVars> = {};
    for (const key of keys) {
        const value = process.env[key];
        if (value) {
            result[key] = value;
        }
    }
    return result;
}

/**
 * 隐藏 API Key 的显示
 */
export function maskApiKey(key: string): string {
    if (key.length <= 8) {
        return '****';
    }
    return key.substring(0, 4) + '****' + key.substring(key.length - 4);
}
