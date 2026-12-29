export declare function readAttachment(url: string, maxMB: 2 | 5): Promise<Buffer<ArrayBuffer>>;
export declare function readArchiveFile(files: {
    Type: string;
    FileName?: string;
    FileSize?: number;
    Url?: string;
}[]): Promise<string>;
