import React from 'react';
interface HelpItem {
    title: string;
    icon?: string;
    desc: string;
}
interface HelpGroup {
    group: string;
    topic: string;
    list: HelpItem[];
}
type Shortcut = [string, string];
export declare function guideContent(topic?: string): {
    title: string;
    groups: HelpGroup[];
    meta: string;
    buttons: Shortcut[][];
    footer: string;
};
export default function MiaoHelp({ topic, icons }?: {
    topic?: string;
    icons?: Record<string, string>;
}): React.JSX.Element;
export {};
