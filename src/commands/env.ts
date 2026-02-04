import { Command } from 'commander';
import * as os from 'os';
import { getProvider, configExists, readConfig } from '../lib/config';
import { providerToEnvVars } from '../lib/env';

/**
 * 生成 PowerShell 环境变量设置脚本
 */
function generatePowerShellScript(envVars: Record<string, string | undefined>, runClaude: boolean): string {
    const lines: string[] = [];

    for (const [key, value] of Object.entries(envVars)) {
        if (value !== undefined) {
            // 转义双引号
            const escapedValue = value.replace(/"/g, '`"');
            lines.push(`$env:${key}="${escapedValue}"`);
        }
    }

    if (runClaude) {
        lines.push('claude');
    }

    return lines.join('; ');
}

/**
 * 生成 Bash 环境变量设置脚本
 */
function generateBashScript(envVars: Record<string, string | undefined>, runClaude: boolean): string {
    const lines: string[] = [];

    for (const [key, value] of Object.entries(envVars)) {
        if (value !== undefined) {
            // 转义特殊字符
            const escapedValue = value.replace(/'/g, "'\\''");
            lines.push(`export ${key}='${escapedValue}'`);
        }
    }

    if (runClaude) {
        lines.push('claude');
    }

    return lines.join(' && ');
}

/**
 * 注册 env 命令
 */
export function registerEnvCommand(program: Command): void {
    program
        .command('env')
        .description('输出环境变量设置脚本 (用于 eval/Invoke-Expression)')
        .option('-p, --provider <id>', '指定供应商 ID，不指定则使用当前供应商')
        .option('-r, --run', '包含启动 claude 命令', false)
        .option('-s, --shell <type>', '指定 shell 类型 (powershell/bash)，默认自动检测')
        .action(async (options) => {
            try {
                // 检查配置文件
                if (!configExists()) {
                    console.error('# 错误: 配置文件不存在，请先运行 cmm init');
                    process.exit(1);
                }

                let providerId: string;

                if (options.provider) {
                    providerId = options.provider;
                } else {
                    const config = readConfig();
                    if (!config.currentProvider) {
                        console.error('# 错误: 未设置当前供应商，请使用 -p 参数指定');
                        process.exit(1);
                    }
                    providerId = config.currentProvider;
                }

                const provider = getProvider(providerId);
                if (!provider) {
                    console.error(`# 错误: 供应商 '${providerId}' 不存在`);
                    process.exit(1);
                }

                const envVars = providerToEnvVars(provider) as unknown as Record<string, string | undefined>;
                const isWindows = os.platform() === 'win32';
                const shellType = options.shell || (isWindows ? 'powershell' : 'bash');

                let script: string;
                if (shellType === 'powershell') {
                    script = generatePowerShellScript(envVars, options.run);
                } else {
                    script = generateBashScript(envVars, options.run);
                }

                // 直接输出脚本，不带任何格式
                console.log(script);

            } catch (error) {
                console.error(`# 错误: ${(error as Error).message}`);
                process.exit(1);
            }
        });
}
