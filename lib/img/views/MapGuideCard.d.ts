import React from 'react';
export declare function mapUsers(resource: string): {
    name: string;
    star: number;
    id: number;
}[];
export default function MapGuideCard({ resource, users }: {
    resource: string;
    users?: (ReturnType<typeof mapUsers>[number] & {
        faceImg?: string;
    })[];
}): React.JSX.Element;
