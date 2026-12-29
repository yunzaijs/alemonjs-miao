export declare function mapEntry(key: string, now?: number): Buffer<ArrayBufferLike> | undefined;
export declare function clearMap(key: string): boolean;
export declare function saveMap(key: string, bytes: Buffer, now?: number): void;
export declare function loadMap(url: string): Promise<Buffer<ArrayBufferLike>>;
