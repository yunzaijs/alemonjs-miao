import React from 'react';
import type { matchCards } from './../../model/miao/tarotExchange.js';
interface Data {
    display: string;
    offer: string;
    give: string[];
    need: string[];
    items: ReturnType<typeof matchCards>;
    label: string;
    reason: string;
    count: number;
}
export default function TarotExchangeCard({ data: d }: {
    data: Data;
}): React.JSX.Element;
export {};
