import React from 'react';
import type { domainList } from '@src/model/miao/domains';
export default function DomainCard({ data: d }: {
    data: ReturnType<typeof domainList>;
}): React.JSX.Element;
