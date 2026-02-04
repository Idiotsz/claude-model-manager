"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerInitCommand = registerInitCommand;
const chalk_1 = __importDefault(require("chalk"));
const config_1 = require("../lib/config");
/**
 * 注册 init 命令
 */
function registerInitCommand(program) {
    program
        .command('init')
        .description('初始化配置文件，生成示例配置')
        .action(() => {
        try {
            const result = (0, config_1.initConfig)();
            if (result.created) {
                console.log(chalk_1.default.green('✓ 配置文件已创建！'));
                console.log();
                console.log(chalk_1.default.cyan('配置文件位置:'));
                console.log(`  ${chalk_1.default.yellow(result.path)}`);
                console.log();
                console.log(chalk_1.default.cyan('请编辑配置文件，填入您的 API Key 和其他配置：'));
                console.log();
                console.log(chalk_1.default.gray('  已预置 3 个供应商示例：'));
                console.log(chalk_1.default.gray('    - anthropic: Anthropic 官方 API'));
                console.log(chalk_1.default.gray('    - openrouter: OpenRouter 代理'));
                console.log(chalk_1.default.gray('    - deepseek: DeepSeek'));
                console.log();
                console.log(chalk_1.default.cyan('编辑完成后，运行以下命令启动 Claude Code：'));
                console.log(`  ${chalk_1.default.green('cmm code')}`);
            }
            else {
                console.log(chalk_1.default.yellow('⚠ 配置文件已存在'));
                console.log();
                console.log(chalk_1.default.cyan('配置文件位置:'));
                console.log(`  ${chalk_1.default.yellow(result.path)}`);
                console.log();
                console.log(chalk_1.default.gray('如需重新初始化，请先删除该文件'));
            }
        }
        catch (error) {
            console.error(chalk_1.default.red('✗ 初始化失败:'), error.message);
            process.exit(1);
        }
    });
}
//# sourceMappingURL=init.js.map