import React from 'react';
import type { VoiceReport } from './../../model/miao/voice.js';
export default function VoiceCard({ data: d }: {
    data: VoiceReport & {
        icon?: string;
    };
}): React.JSX.Element;
