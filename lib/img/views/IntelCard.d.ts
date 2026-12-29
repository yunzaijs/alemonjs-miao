import React from 'react';
import type { QuizView } from './../../model/miao/quiz.js';
export default function IntelCard({ data: d, faces }: {
    data: QuizView;
    faces?: Record<string, string | undefined>;
}): React.JSX.Element;
