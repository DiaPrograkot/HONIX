import { STATE_SEA, STATE_LAND, STATE_TRAIL } from '../constants.js';

export function createPlayer(x = 2, y = 2) {
    return {
        x, y,
        direction: null,
        trail: [],
        isOnLand: true
    };
}

export function resetPlayer(player, grid) {
    // Очищаем след
    player.trail.forEach(p => {
        if (grid[p.y] && grid[p.y][p.x] === STATE_TRAIL) {
            grid[p.y][p.x] = STATE_SEA;
        }
    });
    
    player.x = 2;
    player.y = 2;
    player.trail = [];
    player.isOnLand = true;
    player.direction = null;
}

export function checkTrailCollision(player, newX, newY) {
    for (let i = 0; i < player.trail.length - 2; i++) {
        if (player.trail[i].x === newX && player.trail[i].y === newY)
            return true;
    }
    return false;
}