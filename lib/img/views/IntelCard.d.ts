import React from 'react';
import type { QuizView } from '@src/model/miao/quiz';
export default function IntelCard({ data: d, faces }: {
    data: QuizView;
    faces?: Record<string, string | undefined>;
}): React.JSX.Element;
