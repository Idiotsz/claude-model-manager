import { Command } from 'commander';
import chalk from 'chalk';
import { getConfigPath, configExists } from '../lib/config';

/**
 * 注册 config 命令
 */
export function registerConfigCommand(program: Command): void {
    program
        .command('config')
        .description('显示配置文件路径')
        .action(() => {
            const configPath = getConfigPath();
            const exists = configExists();

            console.log(chalk.cyan('配置文件路径:'));
            console.log(`  ${chalk.yellow(configPath)}`);
            console.log();

            if (exists) {
                console.log(chalk.green('✓ 配置文件存在'));
                console.log();
                console.log(chalk.gray('提示: 直接编辑此文件来管理供应商配置'));
            } else {
                console.log(chalk.yellow('⚠ 配置文件不存在'));
                console.log();
                console.log(chalk.cyan('运行以下命令创建配置文件：'));
                console.log(`  ${chalk.green('cmm init')}`);
            }
        });
}
