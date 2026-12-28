const reg = ['win32'].includes(process.platform) ? /^file:\/\/\// : /^file:\/\// ;
const fileUrl = new URL('../../cover-sr-WjwC_gH0.webp', import.meta.url).href.replace(reg, '');

export { fileUrl as default };
