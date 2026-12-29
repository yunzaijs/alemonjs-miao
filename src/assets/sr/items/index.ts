import itemsData from '@src/assets/sr/items/data.json';
import extra from './extra.json';
export default { ...itemsData, ...extra } as Record<string, { id: string; name: string; rarity: number; icon: string | null }>;
