import React from 'react';
import type { skillPage } from './../../model/miao/zzzSkill.js';
export default function ZzzSkillCard({ data: d }: {
    data: ReturnType<typeof skillPage> & {
        version: string;
        icon: string;
        middle?: string;
        illustration?: string;
    };
}): React.JSX.Element;
