import type { ProfileData } from './enka';
type Reader = (uid: string, source: string, signal: AbortSignal) => Promise<ProfileData | null>;
export interface ProfilePolicy {
    view?: boolean;
    owner?: string;
}
export declare function requestProfile(url: string, signal: AbortSignal): Promise<any>;
export declare function loadPublic(uid: string, game: 'gs' | 'sr', custom: string | undefined, mirror: string | undefined, main: string, read: Reader, policy: ProfilePolicy): Promise<ProfileData | null>;
export {};
