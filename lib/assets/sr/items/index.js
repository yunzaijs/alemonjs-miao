import itemsData from './data.json.js';
import extra from './extra.json.js';

var items = { ...itemsData, ...extra };

export { items as default };
