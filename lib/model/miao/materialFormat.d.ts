export declare const iconPattern: RegExp;
export declare const facePattern: RegExp;
export declare function materialFormat(data: Buffer, icons: boolean): "png" | "gif" | "jpeg" | "webp" | undefined;
export declare const blobPattern: RegExp;
export declare function parseCatalog(data: Buffer): Record<string, string>;
