import React from 'react';
import type { equipmentAliasRows } from '@src/model/miao/equipmentAlias.js';
type Data = {
    game: 'gs' | 'sr';
    term: string;
    items: ReturnType<typeof equipmentAliasRows>;
    total: number;
    label: string;
};
export default function EquipmentAliases({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
