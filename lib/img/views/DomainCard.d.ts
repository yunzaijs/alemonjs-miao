import React from 'react';
import type { domainList } from './../../model/miao/domains.js';
export default function DomainCard({ data: d, icons }: {
    data: ReturnType<typeof domainList>;
    icons?: Record<string, string>;
}): React.JSX.Element;
