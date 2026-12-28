const reg = ['win32'].includes(process.platform) ? /^file:\/\/\// : /^file:\/\// ;
const fileUrl = new URL('../../cover-zzz-C1Odh2fU.webp', import.meta.url).href.replace(reg, '');

export { fileUrl as default };
