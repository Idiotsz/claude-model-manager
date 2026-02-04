import { Config, Provider } from '../types';
/**
 * 获取配置文件目录
 */
export declare function getConfigDir(): string;
/**
 * 获取配置文件路径
 */
export declare function getConfigPath(): string;
/**
 * 生成示例配置
 */
export declare function getSampleConfig(): Config;
/**
 * 检查配置文件是否存在
 */
export declare function configExists(): boolean;
/**
 * 读取配置文件
 */
export declare function readConfig(): Config;
/**
 * 写入配置文件
 */
export declare function writeConfig(config: Config): void;
/**
 * 初始化配置文件
 */
export declare function initConfig(): {
    created: boolean;
    path: string;
};
/**
 * 获取供应商列表
 */
export declare function getProviders(): {
    id: string;
    provider: Provider;
}[];
/**
 * 获取指定供应商
 */
export declare function getProvider(id: string): Provider | undefined;
/**
 * 更新当前供应商
 */
export declare function setCurrentProvider(id: string): void;
//# sourceMappingURL=config.d.ts.map