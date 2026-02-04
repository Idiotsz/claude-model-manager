#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import * as fs from 'fs';
import * as path from 'path';
import { registerInitCommand } from './commands/init';
import { registerCodeCommand } from './commands/code';
import { registerConfigCommand } from './commands/config';
import { registerStatusCommand } from './commands/status';
import { registerEnvCommand } from './commands/env';

// 从 package.json 读取版本号
const packageJsonPath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

const program = new Command();

program
    .name('cmm')
    .description('Claude Code 模型管理工具 - 管理模型供应商和环境变量')
    .version(packageJson.version);

// 注册命令
registerInitCommand(program);
registerCodeCommand(program);
registerConfigCommand(program);
registerStatusCommand(program);
registerEnvCommand(program);

// 默认命令 - 显示帮助
program.action(() => {
    console.log(chalk.cyan.bold('Claude Code 模型管理工具'));
    console.log();
    console.log(chalk.gray('使用 `cmm --help` 查看所有命令'));
    console.log();
    console.log(chalk.cyan('快速开始:'));
    console.log(`  1. ${chalk.green('cmm init')}     初始化配置文件`);
    console.log(`  2. ${chalk.gray('编辑配置文件，填入 API Key')}`);
    console.log(`  3. ${chalk.green('cmm code')}     选择供应商并启动 Claude Code`);
    console.log();
});

program.parse();
