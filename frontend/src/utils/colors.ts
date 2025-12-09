// 积极阳光的颜色调色板
export const weekColors = [
  {
    primary: '#FFB6C1', // 浅粉色
    secondary: '#FFE4E1',
    border: '#FF91A4',
    text: '#8B4A5C',
  },
  {
    primary: '#FFD700', // 金黄色
    secondary: '#FFF8DC',
    border: '#FFA500',
    text: '#8B6914',
  },
  {
    primary: '#98FB98', // 淡绿色
    secondary: '#F0FFF0',
    border: '#90EE90',
    text: '#2F4F2F',
  },
  {
    primary: '#87CEEB', // 天蓝色
    secondary: '#E0F6FF',
    border: '#4682B4',
    text: '#1E3A5F',
  },
  {
    primary: '#DDA0DD', // 梅花色
    secondary: '#F5E6FF',
    border: '#BA55D3',
    text: '#6B2C91',
  },
  {
    primary: '#F0E68C', // 卡其色
    secondary: '#FFFACD',
    border: '#DAA520',
    text: '#8B7355',
  },
  {
    primary: '#FFA07A', // 浅鲑鱼色
    secondary: '#FFE4B5',
    border: '#FF7F50',
    text: '#8B4513',
  },
  {
    primary: '#20B2AA', // 浅海绿色
    secondary: '#E0FFFF',
    border: '#008B8B',
    text: '#2F4F4F',
  },
  {
    primary: '#FF69B4', // 热粉色
    secondary: '#FFB6C1',
    border: '#FF1493',
    text: '#8B0A50',
  },
  {
    primary: '#FFDAB9', // 桃色
    secondary: '#FFF8DC',
    border: '#FFA500',
    text: '#8B4513',
  },
  {
    primary: '#B0E0E6', // 粉蓝色
    secondary: '#E0F7FA',
    border: '#5F9EA0',
    text: '#2F4F4F',
  },
  {
    primary: '#FFE4B5', // 莫卡辛色
    secondary: '#FFF8DC',
    border: '#DEB887',
    text: '#8B7355',
  },
  {
    primary: '#FFB347', // 橙色
    secondary: '#FFE4B5',
    border: '#FF8C00',
    text: '#8B4513',
  },
  {
    primary: '#AFEEEE', // 淡青色
    secondary: '#E0FFFF',
    border: '#48D1CC',
    text: '#2F4F4F',
  },
  {
    primary: '#FFC0CB', // 粉色
    secondary: '#FFE4E1',
    border: '#FF69B4',
    text: '#8B0A50',
  },
  {
    primary: '#D8BFD8', // 蓟色
    secondary: '#F5E6FF',
    border: '#9370DB',
    text: '#4B0082',
  },
  {
    primary: '#F5DEB3', // 小麦色
    secondary: '#FFF8DC',
    border: '#D2B48C',
    text: '#8B7355',
  },
  {
    primary: '#B0C4DE', // 淡钢蓝色
    secondary: '#E6F3FF',
    border: '#6495ED',
    text: '#1E3A5F',
  },
  {
    primary: '#FFE4E1', // 薄雾玫瑰色
    secondary: '#FFF0F5',
    border: '#FFB6C1',
    text: '#8B4A5C',
  },
  {
    primary: '#E6E6FA', // 淡紫色
    secondary: '#F5F5FF',
    border: '#9370DB',
    text: '#4B0082',
  },
];

// 根据索引获取颜色（循环使用）
export const getWeekColor = (index: number) => {
  return weekColors[index % weekColors.length];
};

