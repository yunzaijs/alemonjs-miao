import d0 from '@src/assets/sr/character/万敌/data.json';
import d1 from '@src/assets/sr/character/三月七 (冰)/data.json';
import d2 from '@src/assets/sr/character/三月七 (虚数)/data.json';
import d3 from '@src/assets/sr/character/丹恒/data.json';
import d4 from '@src/assets/sr/character/丹恒•腾荒/data.json';
import d5 from '@src/assets/sr/character/丹恒•饮月/data.json';
import d6 from '@src/assets/sr/character/乱破/data.json';
import d7 from '@src/assets/sr/character/云璃/data.json';
import d8 from '@src/assets/sr/character/佩拉/data.json';
import d9 from '@src/assets/sr/character/停云/data.json';
import d10 from '@src/assets/sr/character/克拉拉/data.json';
import d11 from '@src/assets/sr/character/刃/data.json';
import d12 from '@src/assets/sr/character/刻律德菈/data.json';
import d13 from '@src/assets/sr/character/加拉赫/data.json';
import d14 from '@src/assets/sr/character/卡芙卡/data.json';
import d15 from '@src/assets/sr/character/卢卡/data.json';
import d16 from '@src/assets/sr/character/大丽花/data.json';
import d17 from '@src/assets/sr/character/大黑塔/data.json';
import d18 from '@src/assets/sr/character/姬子/data.json';
import d19 from '@src/assets/sr/character/娜塔莎/data.json';
import d20 from '@src/assets/sr/character/寒鸦/data.json';
import d21 from '@src/assets/sr/character/布洛妮娅/data.json';
import d22 from '@src/assets/sr/character/希儿/data.json';
import d23 from '@src/assets/sr/character/希露瓦/data.json';
import d24 from '@src/assets/sr/character/开拓者 (同谐)/data.json';
import d25 from '@src/assets/sr/character/开拓者 (火)/data.json';
import d26 from '@src/assets/sr/character/开拓者 (物理)/data.json';
import d27 from '@src/assets/sr/character/开拓者 (记忆)/data.json';
import d28 from '@src/assets/sr/character/彦卿/data.json';
import d29 from '@src/assets/sr/character/忘归人/data.json';
import d30 from '@src/assets/sr/character/托帕&账账/data.json';
import d31 from '@src/assets/sr/character/昔涟/data.json';
import d32 from '@src/assets/sr/character/星期日/data.json';
import d33 from '@src/assets/sr/character/景元/data.json';
import d34 from '@src/assets/sr/character/杰帕德/data.json';
import d35 from '@src/assets/sr/character/桂乃芬/data.json';
import d36 from '@src/assets/sr/character/桑博/data.json';
import d37 from '@src/assets/sr/character/椒丘/data.json';
import d38 from '@src/assets/sr/character/波提欧/data.json';
import d39 from '@src/assets/sr/character/流萤/data.json';
import d40 from '@src/assets/sr/character/海瑟音/data.json';
import d41 from '@src/assets/sr/character/火花/data.json';
import d42 from '@src/assets/sr/character/灵砂/data.json';
import d43 from '@src/assets/sr/character/爻光/data.json';
import d44 from '@src/assets/sr/character/玲可/data.json';
import d45 from '@src/assets/sr/character/瓦尔特/data.json';
import d46 from '@src/assets/sr/character/白厄/data.json';
import d47 from '@src/assets/sr/character/白露/data.json';
import d48 from '@src/assets/sr/character/真理医生/data.json';
import d49 from '@src/assets/sr/character/知更鸟/data.json';
import d50 from '@src/assets/sr/character/砂金/data.json';
import d51 from '@src/assets/sr/character/符玄/data.json';
import d52 from '@src/assets/sr/character/米沙/data.json';
import d53 from '@src/assets/sr/character/素裳/data.json';
import d54 from '@src/assets/sr/character/缇宝/data.json';
import d55 from '@src/assets/sr/character/罗刹/data.json';
import d56 from '@src/assets/sr/character/翡翠/data.json';
import d57 from '@src/assets/sr/character/艾丝妲/data.json';
import d58 from '@src/assets/sr/character/花火/data.json';
import d59 from '@src/assets/sr/character/藿藿/data.json';
import d60 from '@src/assets/sr/character/虎克/data.json';
import d61 from '@src/assets/sr/character/貊泽/data.json';
import d62 from '@src/assets/sr/character/赛飞儿/data.json';
import d63 from '@src/assets/sr/character/遐蝶/data.json';
import d64 from '@src/assets/sr/character/那刻夏/data.json';
import d65 from '@src/assets/sr/character/银枝/data.json';
import d66 from '@src/assets/sr/character/银狼/data.json';
import d67 from '@src/assets/sr/character/镜流/data.json';
import d68 from '@src/assets/sr/character/长夜月/data.json';
import d69 from '@src/assets/sr/character/阮•梅/data.json';
import d70 from '@src/assets/sr/character/阿兰/data.json';
import d71 from '@src/assets/sr/character/阿格莱雅/data.json';
import d72 from '@src/assets/sr/character/雪衣/data.json';
import d73 from '@src/assets/sr/character/青雀/data.json';
import d74 from '@src/assets/sr/character/风堇/data.json';
import d75 from '@src/assets/sr/character/飞霄/data.json';
import d76 from '@src/assets/sr/character/驭空/data.json';
import d77 from '@src/assets/sr/character/黄泉/data.json';
import d78 from '@src/assets/sr/character/黑塔/data.json';
import d79 from '@src/assets/sr/character/黑天鹅/data.json';

/** 角色名 → data.json 内容 */
import atlas from '../atlas.json';

const { 星·欢愉: stelle, 穹·欢愉: caelus, ...newCharacters } = atlas;

export const trailblazerForms: Record<string, typeof stelle | typeof caelus> = { 星·欢愉: stelle, 穹·欢愉: caelus };

export const SR_CHARACTER_DATA: Record<string, any> = {
  ...newCharacters,
  '开拓者 (欢愉)': { ...stelle, name: '开拓者 (欢愉)' },
  万敌: d0,
  '三月七 (冰)': d1,
  '三月七 (虚数)': d2,
  丹恒: d3,
  '丹恒•腾荒': d4,
  '丹恒•饮月': d5,
  乱破: d6,
  云璃: d7,
  佩拉: d8,
  停云: d9,
  克拉拉: d10,
  刃: d11,
  刻律德菈: d12,
  加拉赫: d13,
  卡芙卡: d14,
  卢卡: d15,
  大丽花: d16,
  大黑塔: d17,
  姬子: d18,
  娜塔莎: d19,
  寒鸦: d20,
  布洛妮娅: d21,
  希儿: d22,
  希露瓦: d23,
  '开拓者 (同谐)': d24,
  '开拓者 (火)': d25,
  '开拓者 (物理)': d26,
  '开拓者 (记忆)': d27,
  彦卿: d28,
  忘归人: d29,
  '托帕&账账': d30,
  昔涟: d31,
  星期日: d32,
  景元: d33,
  杰帕德: d34,
  桂乃芬: d35,
  桑博: d36,
  椒丘: d37,
  波提欧: d38,
  流萤: d39,
  海瑟音: d40,
  火花: d41,
  灵砂: d42,
  爻光: d43,
  玲可: d44,
  瓦尔特: d45,
  白厄: d46,
  白露: d47,
  真理医生: d48,
  知更鸟: d49,
  砂金: d50,
  符玄: d51,
  米沙: d52,
  素裳: d53,
  缇宝: d54,
  罗刹: d55,
  翡翠: d56,
  艾丝妲: d57,
  花火: d58,
  藿藿: d59,
  虎克: d60,
  貊泽: d61,
  赛飞儿: d62,
  遐蝶: d63,
  那刻夏: d64,
  银枝: d65,
  银狼: d66,
  镜流: d67,
  长夜月: d68,
  '阮•梅': d69,
  阿兰: d70,
  阿格莱雅: d71,
  雪衣: d72,
  青雀: d73,
  风堇: d74,
  飞霄: d75,
  驭空: d76,
  黄泉: d77,
  黑塔: d78,
  黑天鹅: d79
};
