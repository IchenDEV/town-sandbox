import { WorldEvent } from '../../types';

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export const EVENT_TEMPLATES: Omit<WorldEvent, 'id' | 'startTime' | 'endTime'>[] = [
  {
    name: '暴风雨',
    description: '一场强烈的暴风雨即将来临',
    type: 'weather',
    effects: [{ target: 'weather', change: { type: 'stormy', price: 1.2 } }],
    notification: '⚠️ 暴风雨即将来临，请做好准备！',
    isGlobal: true
  },
  {
    name: '黄金周',
    description: '连续的晴朗天气',
    type: 'weather',
    effects: [{ target: 'weather', change: { type: 'sunny', price: 0.9 } }],
    notification: '☀️ 连续晴朗的好天气！',
    isGlobal: true
  },
  {
    name: '经济繁荣',
    description: '经济发展繁荣，工作机会增加',
    type: 'economic',
    effects: [{ target: 'price', change: 1.1 }],
    notification: '📈 经济繁荣，工作工资提升！',
    isGlobal: true
  },
  {
    name: '经济衰退',
    description: '经济不景气，物价上涨',
    type: 'economic',
    effects: [{ target: 'price', change: 1.3 }],
    notification: '📉 经济衰退，物价上涨...',
    isGlobal: true
  },
  {
    name: '股票牛市',
    description: '股市上涨，投资收益增加',
    type: 'economic',
    effects: [{ target: 'price', change: { stocks: 1.2 } }],
    notification: '📊 股票牛市，是时候投资了！',
    isGlobal: true
  },
  {
    name: '节日庆典',
    description: '小镇举办节日庆典',
    type: 'social',
    effects: [{ target: 'location', change: { mood: 20 } }],
    notification: '🎉 小镇正在举办节日庆典！',
    isGlobal: true
  },
  {
    name: '明星驾到',
    description: '知名明星来到小镇',
    type: 'social',
    effects: [{ target: 'spawn', change: { type: 'celebrity' } }],
    notification: '⭐ 明星驾到小镇！',
    isGlobal: true
  },
  {
    name: '春节',
    description: '中国传统新年',
    type: 'festival',
    effects: [{ target: 'price', change: { gift: 1.5, food: 1.2 } }],
    notification: '🧧 春节到！恭喜发财！',
    isGlobal: true
  },
  {
    name: '情人节',
    description: '浪漫的情人节',
    type: 'festival',
    effects: [{ target: 'price', change: { flower: 2.0, gift: 1.5 } }],
    notification: '💕 情人节快乐！',
    isGlobal: true
  },
  {
    name: '万圣节',
    description: '不给糖就捣蛋',
    type: 'festival',
    effects: [{ target: 'price', change: { candy: 1.5 } }],
    notification: '🎃 万圣节快乐！',
    isGlobal: true
  },
  {
    name: '圣诞节',
    description: '圣诞快乐',
    type: 'festival',
    effects: [{ target: 'price', change: { gift: 1.8 } }],
    notification: '🎄 圣诞快乐！',
    isGlobal: true
  },
  {
    name: '火灾',
    description: '小镇发生火灾',
    type: 'emergency',
    effects: [{ target: 'location', change: { type: 'fire', price: 2.0 } }],
    notification: '🔥 小镇发生火灾！',
    isGlobal: false
  },
  {
    name: '盗窃案',
    description: '发生盗窃案',
    type: 'emergency',
    effects: [{ target: 'location', change: { mood: -10 } }],
    notification: '⚠️ 小镇发生盗窃案，大家小心！',
    isGlobal: true
  }
];

export const EVENT_TYPE_DESCRIPTIONS: Record<string, string> = {
  weather: '天气变化',
  economic: '经济影响',
  social: '社会活动',
  festival: '节日庆祝',
  emergency: '紧急事件'
};
