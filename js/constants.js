// Состояния игры
export const GAME_STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    GAME_OVER: 'gameOver',
    LEVEL_TRANSITION: 'levelTransition'
};

// Состояния клеток
export const STATE_SEA = 0;
export const STATE_LAND = 1;
export const STATE_TRAIL = 2;
export const STATE_WALL = 3;

// Размеры
export const CELL_SIZE = 8;
export const GRID_SIZE = 600 / CELL_SIZE;
export const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;
export const ENTITY_SIZE = 6;
export const ENEMY_SPEED = 6.0;

// Интервалы
export const MOVE_INTERVAL = 20;
export const LEVEL_TRANSITION_DURATION = 200;

// Очки
export const POINTS_PER_CELL = 0.28;
export const BASE_ENEMY_COUNT = 3;
export const MAX_LIVES = 9;

// Цвета
export const COLORS = {
    LAND: '#0000ff',
    TRAIL: '#00FF00',
    PLAYER: 'yellow',
    SEA_ENEMY: 'red',
    LAND_ENEMY: '#f600f6',
    BORDER: '#0000ff'
};