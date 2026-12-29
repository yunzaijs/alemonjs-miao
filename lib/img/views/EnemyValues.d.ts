import React from 'react';
import type { enemyValues } from './../../model/miao/enemyValues.js';
export default function EnemyValues({ data: d }: {
    data: Exclude<ReturnType<typeof enemyValues>, string>;
}): React.JSX.Element;
