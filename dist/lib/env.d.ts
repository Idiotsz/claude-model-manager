import { Provider, EnvVars } from '../types';
/**
 * 将供应商配置转换为环境变量对象
 */
export declare function providerToEnvVars(provider: Provider): EnvVars;
/**
 * 生成设置环境变量的 shell 脚本 (用于 eval)
 */
export declare function generateEnvScript(provider: Provider): string;
/**
 * 生成启动 Claude Code 的命令 (带环境变量)
 */
export declare function generateClaudeCodeCommand(provider: Provider): string;
/**
 * 获取当前已设置的 Claude 相关环境变量
 */
export declare function getCurrentEnvVars(): Partial<EnvVars>;
/**
 * 隐藏 API Key 的显示
 */
export declare function maskApiKey(key: string): string;
//# sourceMappingURL=env.d.ts.map