import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';
import GuideSheet, { sheetText, type Sheet } from '@src/img/views/GuideSheet';
import { sendRows } from './libraryReply';

export function guideReply(event: Parameters<typeof sendRows>[0], data: Sheet, rows: Parameters<typeof sendRows>[2]) {
  return sendRows(
    event,
    renderComponentIsHtmlToBuffer(GuideSheet, { data }).catch(() => false),
    rows,
    sheetText(data)
  );
}
