import React from 'react';
import { type QuizView } from './../../model/miao/quiz.js';
export default function QuizCard({ data: d, faces, visual }: {
    data: QuizView;
    visual?: string;
    faces?: (string | undefined)[];
}): React.JSX.Element;
