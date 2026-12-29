import React from 'react';
import type { equipmentUsageArt } from './../../model/miao/equipmentUsageArt.js';
type Data = Awaited<ReturnType<typeof equipmentUsageArt>> & {
    setsFirst?: boolean;
};
export default function EquipmentUsageCard({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
