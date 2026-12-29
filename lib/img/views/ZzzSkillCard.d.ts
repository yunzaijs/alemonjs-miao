import React from 'react';
import type { skillPage } from '@src/model/miao/zzzSkill';
export default function ZzzSkillCard({ data: d }: {
    data: ReturnType<typeof skillPage> & {
        version: string;
        icon: string;
    };
}): React.JSX.Element;
