import { format, startOfWeek, endOfWeek, addWeeks, subWeeks, isSameWeek, startOfYear, endOfYear, getYear, getWeek } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { WeekInfo } from '../types';

export interface YearGroup {
  year: number;
  weeks: WeekInfo[];
}

export const getWeekInfo = (date: Date): WeekInfo => {
  const start = startOfWeek(date, { weekStartsOn: 1 }); // 周一开始
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return {
    start,
    end,
    weekStartStr: format(start, 'yyyy-MM-dd'),
    weekEndStr: format(end, 'yyyy-MM-dd'),
  };
};

export const formatWeekRange = (weekInfo: WeekInfo): string => {
  return `${format(weekInfo.start, 'M月d日', { locale: zhCN })} - ${format(weekInfo.end, 'M月d日', { locale: zhCN })}`;
};

// 生成指定年份的所有周
export const generateWeeksForYear = (year: number): WeekInfo[] => {
  const weeks: WeekInfo[] = [];
  const yearStart = startOfYear(new Date(year, 0, 1));
  const yearEnd = endOfYear(new Date(year, 11, 31));
  
  // 从年初的第一周开始
  let currentDate = startOfWeek(yearStart, { weekStartsOn: 1 });
  
  while (currentDate <= yearEnd) {
    const weekInfo = getWeekInfo(currentDate);
    // 只添加属于该年的周（周的结束日期在该年内）
    if (getYear(weekInfo.end) === year || getYear(weekInfo.start) === year) {
      weeks.push(weekInfo);
    }
    currentDate = addWeeks(currentDate, 1);
  }
  
  return weeks;
};

// 生成多个年份的周（按年份分组）
export const generateWeeksByYears = (startYear: number, endYear: number): YearGroup[] => {
  const yearGroups: YearGroup[] = [];
  
  for (let year = startYear; year <= endYear; year++) {
    const weeks = generateWeeksForYear(year);
    if (weeks.length > 0) {
      yearGroups.push({
        year,
        weeks,
      });
    }
  }
  
  return yearGroups;
};

// 兼容旧代码：生成周数组（不分组）
export const generateWeeks = (centerDate: Date, count: number = 52): WeekInfo[] => {
  const weeks: WeekInfo[] = [];
  const startOffset = Math.floor(count / 2);
  
  for (let i = -startOffset; i <= count - startOffset; i++) {
    const weekDate = addWeeks(centerDate, i);
    weeks.push(getWeekInfo(weekDate));
  }
  
  return weeks;
};

export const isCurrentWeek = (weekInfo: WeekInfo): boolean => {
  return isSameWeek(new Date(), weekInfo.start, { weekStartsOn: 1 });
};

export const getTodayWeek = (): WeekInfo => {
  return getWeekInfo(new Date());
};

