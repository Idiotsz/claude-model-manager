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
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerEnvCommand = registerEnvCommand;
const os = __importStar(require("os"));
const config_1 = require("../lib/config");
const env_1 = require("../lib/env");
/**
 * 生成 PowerShell 环境变量设置脚本
 */
function generatePowerShellScript(envVars, runClaude) {
    const lines = [];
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
function generateBashScript(envVars, runClaude) {
    const lines = [];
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
function registerEnvCommand(program) {
    program
        .command('env')
        .description('输出环境变量设置脚本 (用于 eval/Invoke-Expression)')
        .option('-p, --provider <id>', '指定供应商 ID，不指定则使用当前供应商')
        .option('-r, --run', '包含启动 claude 命令', false)
        .option('-s, --shell <type>', '指定 shell 类型 (powershell/bash)，默认自动检测')
        .action(async (options) => {
        try {
            // 检查配置文件
            if (!(0, config_1.configExists)()) {
                console.error('# 错误: 配置文件不存在，请先运行 cmm init');
                process.exit(1);
            }
            let providerId;
            if (options.provider) {
                providerId = options.provider;
            }
            else {
                const config = (0, config_1.readConfig)();
                if (!config.currentProvider) {
                    console.error('# 错误: 未设置当前供应商，请使用 -p 参数指定');
                    process.exit(1);
                }
                providerId = config.currentProvider;
            }
            const provider = (0, config_1.getProvider)(providerId);
            if (!provider) {
                console.error(`# 错误: 供应商 '${providerId}' 不存在`);
                process.exit(1);
            }
            const envVars = (0, env_1.providerToEnvVars)(provider);
            const isWindows = os.platform() === 'win32';
            const shellType = options.shell || (isWindows ? 'powershell' : 'bash');
            let script;
            if (shellType === 'powershell') {
                script = generatePowerShellScript(envVars, options.run);
            }
            else {
                script = generateBashScript(envVars, options.run);
            }
            // 直接输出脚本，不带任何格式
            console.log(script);
        }
        catch (error) {
            console.error(`# 错误: ${error.message}`);
            process.exit(1);
        }
    });
}
//# sourceMappingURL=env.js.map