import type { growthRequest } from './growthRequest.js';
import type { latestGrowthAvatar } from './gearSnapshot.js';
type Request = Extract<ReturnType<typeof growthRequest>, {
    kind: 'role';
}>;
type Saved = Awaited<ReturnType<typeof latestGrowthAvatar>>;
export declare function profileGrowth(request: Request, saved?: Saved): {
    args: string;
    notice: string;
    personal: boolean;
    skillsOnly: boolean;
};
export {};
