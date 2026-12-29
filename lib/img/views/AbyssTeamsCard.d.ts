import React from 'react';
import type { laneTeams, matchTeams } from './../../model/miao/abyssTeams.js';
interface Props {
    pairs: ReturnType<typeof matchTeams>;
    personal: boolean;
    icons: Record<string, string | undefined>;
    version: string;
    hard?: boolean;
    difficulty?: string;
}
export default function AbyssTeamsCard({ data: d }: {
    data: Props;
}): React.JSX.Element;
type Display = Pick<Props, 'icons' | 'personal'>;
export declare function TeamLaneCard({ data: d }: {
    data: Display & {
        title: string;
        tag: string;
        caption: string;
        version: string;
        offset: number;
        teams: ReturnType<typeof laneTeams>;
    };
}): React.JSX.Element;
export {};
