import React from 'react';
import { type GuideData } from '@src/model/miao/communityGuide';
export default function CommunityGuideCard({ data: d, game, material }: {
    data: GuideData | null;
    game: 'gs' | 'zzz' | 'sr';
    material?: boolean;
}): React.JSX.Element;
