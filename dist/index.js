#!/usr/bin/env node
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
const commander_1 = require("commander");
const chalk_1 = __importDefault(require("chalk"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const init_1 = require("./commands/init");
const code_1 = require("./commands/code");
const config_1 = require("./commands/config");
const status_1 = require("./commands/status");
const env_1 = require("./commands/env");
// 从 package.json 读取版本号
const packageJsonPath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
const program = new commander_1.Command();
program
    .name('cmm')
    .description('Claude Code 模型管理工具 - 管理模型供应商和环境变量')
    .version(packageJson.version);
// 注册命令
(0, init_1.registerInitCommand)(program);
(0, code_1.registerCodeCommand)(program);
(0, config_1.registerConfigCommand)(program);
(0, status_1.registerStatusCommand)(program);
(0, env_1.registerEnvCommand)(program);
// 默认命令 - 显示帮助
program.action(() => {
    console.log(chalk_1.default.cyan.bold('Claude Code 模型管理工具'));
    console.log();
    console.log(chalk_1.default.gray('使用 `cmm --help` 查看所有命令'));
    console.log();
    console.log(chalk_1.default.cyan('快速开始:'));
    console.log(`  1. ${chalk_1.default.green('cmm init')}     初始化配置文件`);
    console.log(`  2. ${chalk_1.default.gray('编辑配置文件，填入 API Key')}`);
    console.log(`  3. ${chalk_1.default.green('cmm code')}     选择供应商并启动 Claude Code`);
    console.log();
});
program.parse();
//# sourceMappingURL=index.js.map