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
exports.getConfigDir = getConfigDir;
exports.getConfigPath = getConfigPath;
exports.getSampleConfig = getSampleConfig;
exports.configExists = configExists;
exports.readConfig = readConfig;
exports.writeConfig = writeConfig;
exports.initConfig = initConfig;
exports.getProviders = getProviders;
exports.getProvider = getProvider;
exports.setCurrentProvider = setCurrentProvider;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
/**
 * 获取配置文件目录
 */
function getConfigDir() {
    return path.join(os.homedir(), '.cmm');
}
/**
 * 获取配置文件路径
 */
function getConfigPath() {
    return path.join(getConfigDir(), 'config.json');
}
/**
 * 生成示例配置
 */
function getSampleConfig() {
    return {
        version: '1.0.0',
        currentProvider: 'anthropic',
        providers: {
            anthropic: {
                name: 'Anthropic Official',
                baseUrl: 'https://api.anthropic.com',
                apiKey: 'your-anthropic-api-key-here',
                model: 'claude-sonnet-4-20250514',
                defaultOpusModel: 'claude-opus-4-20250514',
                defaultSonnetModel: 'claude-sonnet-4-20250514',
                defaultHaikuModel: 'claude-haiku-3-5-20241022',
                smallFastModel: 'claude-haiku-3-5-20241022',
                subagentModel: 'claude-sonnet-4-20250514',
                maxOutputTokens: 16000,
            },
            openrouter: {
                name: 'OpenRouter',
                baseUrl: 'https://openrouter.ai/api/v1',
                apiKey: 'your-openrouter-api-key-here',
                model: 'anthropic/claude-sonnet-4',
                defaultOpusModel: 'anthropic/claude-opus-4',
                defaultSonnetModel: 'anthropic/claude-sonnet-4',
                defaultHaikuModel: 'anthropic/claude-3.5-haiku',
                smallFastModel: 'anthropic/claude-3.5-haiku',
            },
            deepseek: {
                name: 'DeepSeek',
                baseUrl: 'https://api.deepseek.com',
                apiKey: 'your-deepseek-api-key-here',
                model: 'deepseek-chat',
            },
        },
    };
}
/**
 * 检查配置文件是否存在
 */
function configExists() {
    return fs.existsSync(getConfigPath());
}
/**
 * 读取配置文件
 */
function readConfig() {
    const configPath = getConfigPath();
    if (!fs.existsSync(configPath)) {
        throw new Error(`配置文件不存在，请先运行 'cmm init' 初始化配置`);
    }
    const content = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(content);
}
/**
 * 写入配置文件
 */
function writeConfig(config) {
    const configDir = getConfigDir();
    if (!fs.existsSync(configDir)) {
        fs.mkdirSync(configDir, { recursive: true });
    }
    const configPath = getConfigPath();
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
}
/**
 * 初始化配置文件
 */
function initConfig() {
    const configPath = getConfigPath();
    const exists = fs.existsSync(configPath);
    if (!exists) {
        writeConfig(getSampleConfig());
        return { created: true, path: configPath };
    }
    return { created: false, path: configPath };
}
/**
 * 获取供应商列表
 */
function getProviders() {
    const config = readConfig();
    return Object.entries(config.providers).map(([id, provider]) => ({
        id,
        provider,
    }));
}
/**
 * 获取指定供应商
 */
function getProvider(id) {
    const config = readConfig();
    return config.providers[id];
}
/**
 * 更新当前供应商
 */
function setCurrentProvider(id) {
    const config = readConfig();
    if (!config.providers[id]) {
        throw new Error(`供应商 '${id}' 不存在`);
    }
    config.currentProvider = id;
    writeConfig(config);
}
//# sourceMappingURL=config.js.map