import React from 'react';
import type { VoiceReport } from '@src/model/miao/voice';
export default function VoiceCard({ data: d }: {
    data: VoiceReport & {
        icon?: string;
    };
}): React.JSX.Element;
