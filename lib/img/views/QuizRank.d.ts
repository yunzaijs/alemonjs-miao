import React from 'react';
import type { QuizRankData } from './../../model/miao/quizRank.js';
export default function QuizRank({ data: d, game }: {
    data: QuizRankData;
    game: 'gs' | 'sr';
}): React.JSX.Element;
