import type { GitHttpRequest, GitHttpResponse } from 'isomorphic-git';
export declare const defaultMirrors: string[];
export type Transfer = {
    host: string;
    bytes: number;
    rate: number;
};
export type ReportTransfer = (progress: Transfer) => void;
export declare function downloadSources(configured: string[], local: boolean, automatic: boolean): AsyncGenerator<string, void, unknown>;
export declare function transferClient(url: string, report?: ReportTransfer): Promise<{
    request: (args: GitHttpRequest) => Promise<GitHttpResponse>;
}>;
