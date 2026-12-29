import React, { type ReactNode } from 'react';
import type { ProfileAvatar } from './../../model/miao/enka.js';
export declare function Page({ game, title, tag, meta, uid, children, kind, hero, footer, scene, compact }: {
    game?: string;
    title: ReactNode;
    tag: string;
    meta?: ReactNode;
    uid?: string;
    children: ReactNode;
    kind: string;
    hero?: ReactNode;
    footer?: ReactNode;
    scene?: string;
    compact?: boolean;
}): React.JSX.Element;
export declare function Section({ title, extra, children, styleName }: {
    title: ReactNode;
    extra?: ReactNode;
    children: ReactNode;
    styleName?: string;
}): React.JSX.Element;
export declare function Metrics({ items }: {
    items: [string, ReactNode][];
}): React.JSX.Element;
export declare function Face({ name, src, game, star, mark, square }: {
    name: string;
    src?: string;
    game?: string;
    star?: number;
    mark?: ReactNode;
    square?: boolean;
}): React.JSX.Element;
export declare function Gauge({ value, max }: {
    value: number;
    max?: number;
}): React.JSX.Element;
export declare function Empty({ children }: {
    children: ReactNode;
}): React.JSX.Element;
export declare function Gear({ avatar, game }: {
    avatar: ProfileAvatar;
    game: string;
}): React.JSX.Element;
export declare function clean(value: string): string;
