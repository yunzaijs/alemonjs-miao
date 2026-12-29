import React from 'react';
import { type QuizView } from '@src/model/miao/quiz';
export default function QuizCard({ data: d, faces, visual }: {
    data: QuizView;
    visual?: string;
    faces?: (string | undefined)[];
}): React.JSX.Element;
