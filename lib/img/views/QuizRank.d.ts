import React from 'react';
import type { QuizRankData } from '@src/model/miao/quizRank';
export default function QuizRank({ data: d, game }: {
    data: QuizRankData;
    game: 'gs' | 'sr';
}): React.JSX.Element;
