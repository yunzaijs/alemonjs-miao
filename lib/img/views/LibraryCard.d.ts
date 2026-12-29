import React from 'react';
import type { LibraryData } from './../../model/miao/library.js';
export default function LibraryCard({ data: d, faces, materialIcon }: {
    data: LibraryData;
    faces?: (string | undefined)[];
    materialIcon?: string;
}): React.JSX.Element;
