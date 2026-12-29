import React from 'react';
import { type Game, type Alias } from '@src/model/miao/roleAlias';
export type AliasView = {
    game?: Game;
    name?: string;
    items: Alias[];
    page: number;
    pages: number;
    total: number;
    help: boolean;
    faces: Record<string, string>;
};
export declare function aliasLines(d: AliasView): string[][];
export default function RoleAliasCard({ data: d }: {
    data: AliasView;
}): React.JSX.Element;
