/** 仅部署者可配置。公开面板请求不使用米游社凭据。 */
export declare function profileSource(game: 'gs' | 'sr'): {
    base: string;
    name: string;
} | undefined;
