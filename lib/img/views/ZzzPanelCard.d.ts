import React from 'react';
import { type Panel, type AgentRow, type estimate } from './../../model/miao/zzzPanel.js';
import type { diskReport } from './../../model/miao/zzzDisk.js';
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
    diskIcons?: Record<string, string | undefined>;
    weaponIcon: string;
    hits: ReturnType<typeof estimate>['result'];
    note: string;
    version: string;
};
export default function ZzzPanelCard({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
