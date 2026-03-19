import { ENTITY_SIZE, CELL_SIZE, STATE_TRAIL } from '../constants.js';

export function checkPlayerEnemyCollision(player, enemies, landEnemies) {
    const playerRect = {
        x: player.x * CELL_SIZE + (CELL_SIZE - ENTITY_SIZE) / 2,
        y: player.y * CELL_SIZE + (CELL_SIZE - ENTITY_SIZE) / 2,
        width: ENTITY_SIZE,
        height: ENTITY_SIZE
    };
    
    // Проверка с морскими врагами
    for (let e of enemies) {
        if (rectCollide(playerRect, { x: e.x, y: e.y, width: ENTITY_SIZE, height: ENTITY_SIZE })) {
            return true;
        }
    }
    
    // Проверка с наземными врагами
    for (let e of landEnemies) {
        if (rectCollide(playerRect, { x: e.x, y: e.y, width: ENTITY_SIZE, height: ENTITY_SIZE })) {
            return true;
        }
    }
    
    return false;
}

export function checkEnemyTrailCollision(enemy, grid) {
    let left = Math.floor(enemy.x / CELL_SIZE);
    let right = Math.floor((enemy.x + ENTITY_SIZE - 1) / CELL_SIZE);
    let top = Math.floor(enemy.y / CELL_SIZE);
    let bottom = Math.floor((enemy.y + ENTITY_SIZE - 1) / CELL_SIZE);

    for (let gy = top; gy <= bottom; gy++) {
        for (let gx = left; gx <= right; gx++) {
            if (gy >= 0 && gy < grid.length && gx >= 0 && gx < grid[0].length) {
                if (grid[gy][gx] === STATE_TRAIL) {
                    return true;
                }
            }
        }
    }
    return false;
}

function rectCollide(r1, r2) {
    return !(r2.x >= r1.x + r1.width ||
             r2.x + r2.width <= r1.x ||
             r2.y >= r1.y + r1.height ||
             r2.y + r2.height <= r1.y);
}