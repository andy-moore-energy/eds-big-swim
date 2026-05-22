export const CANVAS_WIDTH = 390;
export const CANVAS_HEIGHT = 844;

export const BANK_PERCENT = 0.08;
export const BANK_WIDTH = CANVAS_WIDTH * BANK_PERCENT;
export const WATER_LEFT = BANK_WIDTH;
export const WATER_RIGHT = CANVAS_WIDTH - BANK_WIDTH;
export const WATER_WIDTH = WATER_RIGHT - WATER_LEFT;

export const DRIFT_SPEED = CANVAS_HEIGHT / 10;
export const SWIM_SPEED = DRIFT_SPEED * 3;
export const PLAYER_RADIUS = 22;

export const SPAWN_INTERVAL_INITIAL = 2000;
export const SPAWN_INTERVAL_MIN = 700;
export const OBSTACLE_SPEED_INITIAL = 90;
export const OBSTACLE_SPEED_MAX = 260;
export const DIFFICULTY_RAMP_TIME = 120;

export const POINTS_PER_SECOND = 10;
export const NEAR_MISS_BONUS = 50;
export const NEAR_MISS_DISTANCE = 18;
