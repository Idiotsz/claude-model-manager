"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCodeCommand = registerCodeCommand;
const chalk_1 = __importDefault(require("chalk"));
const inquirer_1 = __importDefault(require("inquirer"));
const child_process_1 = require("child_process");
const os = __importStar(require("os"));
const config_1 = require("../lib/config");
const env_1 = require("../lib/env");
/**
 * 注册 code 命令
 */
function registerCodeCommand(program) {
    program
        .command('code')
        .description('选择模型供应商并启动 Claude Code')
        .option('-p, --provider <id>', '直接指定供应商 ID')
        .action(async (options) => {
        try {
            // 检查配置文件
            if (!(0, config_1.configExists)()) {
                console.log(chalk_1.default.red('✗ 配置文件不存在'));
                console.log(chalk_1.default.cyan('请先运行初始化命令：'));
                console.log(`  ${chalk_1.default.green('cmm init')}`);
                process.exit(1);
            }
            let selectedProviderId;
            if (options.provider) {
                // 直接使用指定的供应商
                selectedProviderId = options.provider;
                const provider = (0, config_1.getProvider)(selectedProviderId);
                if (!provider) {
                    console.log(chalk_1.default.red(`✗ 供应商 '${selectedProviderId}' 不存在`));
                    process.exit(1);
                }
            }
            else {
                // 交互式选择供应商
                const providers = (0, config_1.getProviders)();
                if (providers.length === 0) {
                    console.log(chalk_1.default.red('✗ 没有配置任何供应商'));
                    console.log(chalk_1.default.cyan('请编辑配置文件添加供应商'));
                    process.exit(1);
                }
                const choices = providers.map(({ id, provider }) => ({
                    name: `${provider.name} (${id}) - ${provider.model}`,
                    value: id,
                }));
                const answer = await inquirer_1.default.prompt([
                    {
                        type: 'list',
                        name: 'provider',
                        message: '请选择模型供应商:',
                        choices,
                    },
                ]);
                selectedProviderId = answer.provider;
            }
            const provider = (0, config_1.getProvider)(selectedProviderId);
            // 更新当前供应商
            (0, config_1.setCurrentProvider)(selectedProviderId);
            console.log();
            console.log(chalk_1.default.green(`✓ 已选择供应商: ${provider.name}`));
            console.log(chalk_1.default.gray(`  模型: ${provider.model}`));
            console.log(chalk_1.default.gray(`  API 地址: ${provider.baseUrl}`));
            console.log();
            // 设置环境变量并启动 Claude Code
            const envVars = (0, env_1.providerToEnvVars)(provider);
            const isWindows = os.platform() === 'win32';
            console.log(chalk_1.default.cyan('正在启动 Claude Code...'));
            console.log();
            // 合并当前环境变量和新的环境变量
            const env = { ...process.env, ...envVars };
            // 启动 claude 进程
            const child = (0, child_process_1.spawn)(isWindows ? 'claude.cmd' : 'claude', [], {
                env,
                stdio: 'inherit',
                shell: true,
            });
            child.on('error', (error) => {
                if (error.code === 'ENOENT') {
                    console.log(chalk_1.default.red('✗ Claude Code 未安装或不在 PATH 中'));
                    console.log(chalk_1.default.cyan('请确保已安装 Claude Code CLI'));
                    console.log();
                    console.log(chalk_1.default.gray('或者手动运行以下命令：'));
                    console.log(chalk_1.default.yellow((0, env_1.generateEnvScript)(provider)));
                    console.log(chalk_1.default.yellow(isWindows ? 'claude' : 'claude'));
                }
                else {
                    console.error(chalk_1.default.red('✗ 启动失败:'), error.message);
                }
                process.exit(1);
            });
            child.on('close', (code) => {
                process.exit(code || 0);
            });
        }
        catch (error) {
            console.error(chalk_1.default.red('✗ 执行失败:'), error.message);
            process.exit(1);
        }
    });
}
//# sourceMappingURL=code.js.map