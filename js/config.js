import { MAX_LIVES } from './constants.js';

export const config = {
    lives: MAX_LIVES,
    maxLives: MAX_LIVES,
    currentLevel: 1,
    totalScore: 0,
    levelScore: 0,
    highScore: localStorage.getItem('honix_highscore') ? 
              parseInt(localStorage.getItem('honix_highscore')) : 0
};

export function saveHighScore(score) {
    if (score > config.highScore) {
        config.highScore = score;
        localStorage.setItem('honix_highscore', score);
    }
}

export function resetGameConfig() {
    config.lives = MAX_LIVES;
    config.currentLevel = 1;
    config.totalScore = 0;
    config.levelScore = 0;
}