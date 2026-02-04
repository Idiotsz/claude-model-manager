import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { spawn } from 'child_process';
import * as os from 'os';
import { getProviders, getProvider, setCurrentProvider, configExists } from '../lib/config';
import { generateEnvScript, providerToEnvVars } from '../lib/env';

/**
 * 注册 code 命令
 */
export function registerCodeCommand(program: Command): void {
    program
        .command('code')
        .description('选择模型供应商并启动 Claude Code')
        .option('-p, --provider <id>', '直接指定供应商 ID')
        .action(async (options) => {
            try {
                // 检查配置文件
                if (!configExists()) {
                    console.log(chalk.red('✗ 配置文件不存在'));
                    console.log(chalk.cyan('请先运行初始化命令：'));
                    console.log(`  ${chalk.green('cmm init')}`);
                    process.exit(1);
                }

                let selectedProviderId: string;

                if (options.provider) {
                    // 直接使用指定的供应商
                    selectedProviderId = options.provider;
                    const provider = getProvider(selectedProviderId);
                    if (!provider) {
                        console.log(chalk.red(`✗ 供应商 '${selectedProviderId}' 不存在`));
                        process.exit(1);
                    }
                } else {
                    // 交互式选择供应商
                    const providers = getProviders();

                    if (providers.length === 0) {
                        console.log(chalk.red('✗ 没有配置任何供应商'));
                        console.log(chalk.cyan('请编辑配置文件添加供应商'));
                        process.exit(1);
                    }

                    const choices = providers.map(({ id, provider }) => ({
                        name: `${provider.name} (${id}) - ${provider.model}`,
                        value: id,
                    }));

                    const answer = await inquirer.prompt([
                        {
                            type: 'list',
                            name: 'provider',
                            message: '请选择模型供应商:',
                            choices,
                        },
                    ]);

                    selectedProviderId = answer.provider;
                }

                const provider = getProvider(selectedProviderId)!;

                // 更新当前供应商
                setCurrentProvider(selectedProviderId);

                console.log();
                console.log(chalk.green(`✓ 已选择供应商: ${provider.name}`));
                console.log(chalk.gray(`  模型: ${provider.model}`));
                console.log(chalk.gray(`  API 地址: ${provider.baseUrl}`));
                console.log();

                // 设置环境变量并启动 Claude Code
                const envVars = providerToEnvVars(provider);
                const isWindows = os.platform() === 'win32';

                console.log(chalk.cyan('正在启动 Claude Code...'));
                console.log();

                // 合并当前环境变量和新的环境变量
                const env = { ...process.env, ...envVars };

                // 启动 claude 进程
                const child = spawn(isWindows ? 'claude.cmd' : 'claude', [], {
                    env,
                    stdio: 'inherit',
                    shell: true,
                });

                child.on('error', (error) => {
                    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
                        console.log(chalk.red('✗ Claude Code 未安装或不在 PATH 中'));
                        console.log(chalk.cyan('请确保已安装 Claude Code CLI'));
                        console.log();
                        console.log(chalk.gray('或者手动运行以下命令：'));
                        console.log(chalk.yellow(generateEnvScript(provider)));
                        console.log(chalk.yellow(isWindows ? 'claude' : 'claude'));
                    } else {
                        console.error(chalk.red('✗ 启动失败:'), error.message);
                    }
                    process.exit(1);
                });

                child.on('close', (code) => {
                    process.exit(code || 0);
                });

            } catch (error) {
                console.error(chalk.red('✗ 执行失败:'), (error as Error).message);
                process.exit(1);
            }
        });
}
