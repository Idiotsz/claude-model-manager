/**
 * 模型供应商配置
 */
export interface Provider {
    /** 供应商显示名称 */
    name: string;
    /** API 基础地址 */
    baseUrl: string;
    /** API 密钥 */
    apiKey: string;
    /** 默认模型 */
    model: string;
    /** Opus 模型别名 */
    defaultOpusModel?: string;
    /** Sonnet 模型别名 */
    defaultSonnetModel?: string;
    /** Haiku 模型别名 */
    defaultHaikuModel?: string;
    /** 快速模型 */
    smallFastModel?: string;
    /** 子代理模型 */
    subagentModel?: string;
    /** 最大输出 token */
    maxOutputTokens?: number;
}
/**
 * 配置文件结构
 */
export interface Config {
    /** 配置版本 */
    version: string;
    /** 当前选中的供应商 ID */
    currentProvider?: string;
    /** 供应商列表 */
    providers: Record<string, Provider>;
}
/**
 * 环境变量映射
 */
export interface EnvVars {
    ANTHROPIC_AUTH_TOKEN: string;
    ANTHROPIC_BASE_URL: string;
    ANTHROPIC_MODEL: string;
    ANTHROPIC_DEFAULT_OPUS_MODEL?: string;
    ANTHROPIC_DEFAULT_SONNET_MODEL?: string;
    ANTHROPIC_DEFAULT_HAIKU_MODEL?: string;
    ANTHROPIC_SMALL_FAST_MODEL?: string;
    CLAUDE_CODE_SUBAGENT_MODEL?: string;
    CLAUDE_CODE_MAX_OUTPUT_TOKENS?: string;
}
//# sourceMappingURL=index.d.ts.map