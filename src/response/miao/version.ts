import { libraryReply } from './libraryReply';
import { release } from '@src/model/miao/release';
import VersionCard from '@src/img/views/VersionCard';
import { createEvent, EventsEnum } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from '@src/model/renderCard';

export default (e: EventsEnum) => {
  const event = createEvent({
    event: e,
    selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
  });

  return libraryReply(
    event,
    renderComponentIsHtmlToBuffer(VersionCard, { data: release }),
    [
      ['更新日志', '/喵喵更新日志'],
      ['查看设置', '/喵喵设置'],
      ['喵喵帮助', '/喵喵帮助']
    ],
    [release.name + ' · v' + release.version, release.description, '/喵喵帮助'].join('\n')
  );
};
