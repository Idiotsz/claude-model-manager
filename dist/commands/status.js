"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStatusCommand = registerStatusCommand;
const chalk_1 = __importDefault(require("chalk"));
const config_1 = require("../lib/config");
const env_1 = require("../lib/env");
/**
 * 注册 status 命令
 */
function registerStatusCommand(program) {
    program
        .command('status')
        .description('显示当前状态和环境变量')
        .action(() => {
        try {
            // 显示配置状态
            console.log(chalk_1.default.cyan.bold('=== 配置状态 ==='));
            console.log();
            if ((0, config_1.configExists)()) {
                const config = (0, config_1.readConfig)();
                const providers = (0, config_1.getProviders)();
                console.log(chalk_1.default.green('✓ 配置文件已加载'));
                console.log(`  版本: ${config.version}`);
                console.log(`  当前供应商: ${chalk_1.default.yellow(config.currentProvider || '未设置')}`);
                console.log(`  已配置供应商数量: ${providers.length}`);
                console.log();
                console.log(chalk_1.default.cyan('供应商列表:'));
                for (const { id, provider } of providers) {
                    const isCurrent = id === config.currentProvider;
                    const prefix = isCurrent ? chalk_1.default.green('→ ') : '  ';
                    const suffix = isCurrent ? chalk_1.default.gray(' (当前)') : '';
                    console.log(`${prefix}${chalk_1.default.yellow(id)}: ${provider.name}${suffix}`);
                    console.log(`    模型: ${provider.model}`);
                    console.log(`    API: ${provider.baseUrl}`);
                }
            }
            else {
                console.log(chalk_1.default.yellow('⚠ 配置文件不存在'));
                console.log(chalk_1.default.gray('  运行 `cmm init` 初始化配置'));
            }
            console.log();
            console.log(chalk_1.default.cyan.bold('=== 当前环境变量 ==='));
            console.log();
            const envVars = (0, env_1.getCurrentEnvVars)();
            const keys = Object.keys(envVars);
            if (keys.length === 0) {
                console.log(chalk_1.default.gray('  没有设置 Claude 相关的环境变量'));
            }
            else {
                for (const [key, value] of Object.entries(envVars)) {
                    let displayValue = value || '';
                    if (key.includes('KEY') || key.includes('API')) {
                        displayValue = (0, env_1.maskApiKey)(displayValue);
                    }
                    console.log(`  ${chalk_1.default.yellow(key)}: ${displayValue}`);
                }
            }
            console.log();
        }
        catch (error) {
            console.error(chalk_1.default.red('✗ 获取状态失败:'), error.message);
            process.exit(1);
        }
    });
}
//# sourceMappingURL=status.js.map