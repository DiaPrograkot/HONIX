import { POINTS_PER_CELL } from '../constants.js';
import { config, saveHighScore } from '../config.js';
import { countLand } from '../core/grid.js';

let lastLandCount = 0;

export function initializeScoring(grid) {
    lastLandCount = countLand(grid);
}

export function addScoreForCapturedLand(grid, updateDisplayCallback) {
    const currentLand = countLand(grid);
    const captured = currentLand - lastLandCount;
    
    if (captured > 0) {
        const points = Math.floor(captured * POINTS_PER_CELL);
        config.levelScore += points;
        config.totalScore += points;
        lastLandCount = currentLand;
        
        updateDisplayCallback?.(config.totalScore);
        saveHighScore(config.totalScore);
    }
}

export function checkLevelComplete(grid, currentLevel, callback) {
    const currentLand = countLand(grid);
    const percent = (currentLand / (75 * 75)) * 100;
    
    if (parseFloat(percent) >= 80) {
        callback();
    }
}