const reg = ['win32'].includes(process.platform) ? /^file:\/\/\// : /^file:\/\// ;
const fileUrl = new URL('../../cover-gs-BvRQ9hZx.webp', import.meta.url).href.replace(reg, '');

export { fileUrl as default };
