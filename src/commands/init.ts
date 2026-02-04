import { Command } from 'commander';
import chalk from 'chalk';
import { initConfig, getConfigPath } from '../lib/config';

/**
 * 注册 init 命令
 */
export function registerInitCommand(program: Command): void {
    program
        .command('init')
        .description('初始化配置文件，生成示例配置')
        .action(() => {
            try {
                const result = initConfig();

                if (result.created) {
                    console.log(chalk.green('✓ 配置文件已创建！'));
                    console.log();
                    console.log(chalk.cyan('配置文件位置:'));
                    console.log(`  ${chalk.yellow(result.path)}`);
                    console.log();
                    console.log(chalk.cyan('请编辑配置文件，填入您的 API Key 和其他配置：'));
                    console.log();
                    console.log(chalk.gray('  已预置 3 个供应商示例：'));
                    console.log(chalk.gray('    - anthropic: Anthropic 官方 API'));
                    console.log(chalk.gray('    - openrouter: OpenRouter 代理'));
                    console.log(chalk.gray('    - deepseek: DeepSeek'));
                    console.log();
                    console.log(chalk.cyan('编辑完成后，运行以下命令启动 Claude Code：'));
                    console.log(`  ${chalk.green('cmm code')}`);
                } else {
                    console.log(chalk.yellow('⚠ 配置文件已存在'));
                    console.log();
                    console.log(chalk.cyan('配置文件位置:'));
                    console.log(`  ${chalk.yellow(result.path)}`);
                    console.log();
                    console.log(chalk.gray('如需重新初始化，请先删除该文件'));
                }
            } catch (error) {
                console.error(chalk.red('✗ 初始化失败:'), (error as Error).message);
                process.exit(1);
            }
        });
}
