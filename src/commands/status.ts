import { Command } from 'commander';
import chalk from 'chalk';
import { readConfig, configExists, getProviders } from '../lib/config';
import { getCurrentEnvVars, maskApiKey } from '../lib/env';

/**
 * 注册 status 命令
 */
export function registerStatusCommand(program: Command): void {
    program
        .command('status')
        .description('显示当前状态和环境变量')
        .action(() => {
            try {
                // 显示配置状态
                console.log(chalk.cyan.bold('=== 配置状态 ==='));
                console.log();

                if (configExists()) {
                    const config = readConfig();
                    const providers = getProviders();

                    console.log(chalk.green('✓ 配置文件已加载'));
                    console.log(`  版本: ${config.version}`);
                    console.log(`  当前供应商: ${chalk.yellow(config.currentProvider || '未设置')}`);
                    console.log(`  已配置供应商数量: ${providers.length}`);
                    console.log();

                    console.log(chalk.cyan('供应商列表:'));
                    for (const { id, provider } of providers) {
                        const isCurrent = id === config.currentProvider;
                        const prefix = isCurrent ? chalk.green('→ ') : '  ';
                        const suffix = isCurrent ? chalk.gray(' (当前)') : '';
                        console.log(`${prefix}${chalk.yellow(id)}: ${provider.name}${suffix}`);
                        console.log(`    模型: ${provider.model}`);
                        console.log(`    API: ${provider.baseUrl}`);
                    }
                } else {
                    console.log(chalk.yellow('⚠ 配置文件不存在'));
                    console.log(chalk.gray('  运行 `cmm init` 初始化配置'));
                }

                console.log();
                console.log(chalk.cyan.bold('=== 当前环境变量 ==='));
                console.log();

                const envVars = getCurrentEnvVars();
                const keys = Object.keys(envVars);

                if (keys.length === 0) {
                    console.log(chalk.gray('  没有设置 Claude 相关的环境变量'));
                } else {
                    for (const [key, value] of Object.entries(envVars)) {
                        let displayValue = value || '';
                        if (key.includes('KEY') || key.includes('API')) {
                            displayValue = maskApiKey(displayValue);
                        }
                        console.log(`  ${chalk.yellow(key)}: ${displayValue}`);
                    }
                }

                console.log();
            } catch (error) {
                console.error(chalk.red('✗ 获取状态失败:'), (error as Error).message);
                process.exit(1);
            }
        });
}
