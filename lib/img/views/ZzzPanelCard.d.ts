import React from 'react';
import { type Panel, type AgentRow, type estimate } from '@src/model/miao/zzzPanel';
import type { diskReport } from '@src/model/miao/zzzDisk';
type Data = {
    scores?: ReturnType<typeof diskReport>;
    uid: string;
    isPublic?: boolean;
    title: string;
    kind: string;
    page: number;
    pages: number;
    agents: (AgentRow & {
        icon: string;
    })[];
    panel?: Panel;
    weaponIcon: string;
    hits: ReturnType<typeof estimate>['result'];
    note: string;
    version: string;
};
export default function ZzzPanelCard({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
