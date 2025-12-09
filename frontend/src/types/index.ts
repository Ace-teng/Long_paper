export interface Note {
  id: number;
  week_start: string;
  week_end: string;
  title: string;
  content: string;
  tags: string[];
  image_path: string | null;
  position_x: number;
  position_y: number;
  created_at: string;
  updated_at: string;
}

export interface WeekInfo {
  start: Date;
  end: Date;
  weekStartStr: string;
  weekEndStr: string;
}

