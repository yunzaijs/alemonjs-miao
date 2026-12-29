import React from 'react';
import type { LibraryData } from '@src/model/miao/library.js';
export default function LibraryCard({ data: d, faces }: {
    data: LibraryData;
    faces?: (string | undefined)[];
}): React.JSX.Element;
