"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerConfigCommand = registerConfigCommand;
const chalk_1 = __importDefault(require("chalk"));
const config_1 = require("../lib/config");
/**
 * 注册 config 命令
 */
function registerConfigCommand(program) {
    program
        .command('config')
        .description('显示配置文件路径')
        .action(() => {
        const configPath = (0, config_1.getConfigPath)();
        const exists = (0, config_1.configExists)();
        console.log(chalk_1.default.cyan('配置文件路径:'));
        console.log(`  ${chalk_1.default.yellow(configPath)}`);
        console.log();
        if (exists) {
            console.log(chalk_1.default.green('✓ 配置文件存在'));
            console.log();
            console.log(chalk_1.default.gray('提示: 直接编辑此文件来管理供应商配置'));
        }
        else {
            console.log(chalk_1.default.yellow('⚠ 配置文件不存在'));
            console.log();
            console.log(chalk_1.default.cyan('运行以下命令创建配置文件：'));
            console.log(`  ${chalk_1.default.green('cmm init')}`);
        }
    });
}
//# sourceMappingURL=config.js.map