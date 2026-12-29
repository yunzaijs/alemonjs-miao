import React from 'react';
import type { getRoleSamples } from './../../model/miao/lelaerApi.js';
type Data = {
    name: string;
    star?: number;
    face?: string;
    rows: Awaited<ReturnType<typeof getRoleSamples>>;
};
export default function RoleSample({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
