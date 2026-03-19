import { ENTITY_SIZE, ENEMY_SPEED, GRID_SIZE, STATE_LAND } from '../constants.js';
import { countLand } from '../core/grid.js';

export function createSeaEnemy(canvasWidth, canvasHeight) {
    let dx = (Math.random() - 0.5) * 2;
    let dy = (Math.random() - 0.5) * 2;
    let length = Math.sqrt(dx * dx + dy * dy);
    
    return {
        x: canvasWidth/2 + (Math.random() * 200 - 100),
        y: canvasHeight/2 + (Math.random() * 200 - 100),
        dx: (dx / length) * ENEMY_SPEED,
        dy: (dy / length) * ENEMY_SPEED,
        type: "sea"
    };
}

export function createLandEnemy(grid, canvasWidth, canvasHeight) {
    let attempts = 0;
    
    while (attempts < 1000) {
        attempts++;
        let x = Math.random() * (canvasWidth - ENTITY_SIZE);
        let y = Math.random() * (canvasHeight - ENTITY_SIZE);
        
        if (isPositionOnLand(grid, x, y)) {
            let dx = (Math.random() - 0.5) * 2;
            let dy = (Math.random() - 0.5) * 2;
            let length = Math.sqrt(dx * dx + dy * dy);
            
            return {
                x, y,
                dx: (dx / length) * ENEMY_SPEED,
                dy: (dy / length) * ENEMY_SPEED,
                type: "land"
            };
        }
    }
    
    // Запасной вариант
    return {
        x: 10, y: 10,
        dx: (Math.random() - 0.5) * ENEMY_SPEED,
        dy: (Math.random() - 0.5) * ENEMY_SPEED,
        type: "land"
    };
}

export function isPositionOnLand(grid, x, y) {
    let left = Math.floor(x / 8);
    let right = Math.floor((x + ENTITY_SIZE - 1) / 8);
    let top = Math.floor(y / 8);
    let bottom = Math.floor((y + ENTITY_SIZE - 1) / 8);

    for (let gy = top; gy <= bottom; gy++) {
        for (let gx = left; gx <= right; gx++) {
            if (gy >= 0 && gy < GRID_SIZE && gx >= 0 && gx < GRID_SIZE) {
                if (grid[gy][gx] !== STATE_LAND) return false;
            } else {
                return false;
            }
        }
    }
    return true;
}

export function moveEnemy(enemy, grid, canvasWidth, canvasHeight) {
    for (let attempt = 0; attempt < 10; attempt++) {
        let newX = enemy.x + enemy.dx;
        let newY = enemy.y + enemy.dy;
        
        // Проверка границ
        if (newX < 0 || newX > canvasWidth - ENTITY_SIZE) {
            enemy.dx *= -1;
            newX = Math.max(0, Math.min(canvasWidth - ENTITY_SIZE, newX));
        }
        if (newY < 0 || newY > canvasHeight - ENTITY_SIZE) {
            enemy.dy *= -1;
            newY = Math.max(0, Math.min(canvasHeight - ENTITY_SIZE, newY));
        }
        
        // Для морских врагов - проверка столкновения с сушей
        if (enemy.type === 'sea') {
            if (!checkSeaEnemyCollisionWithLand(grid, newX, newY)) {
                enemy.x = newX;
                enemy.y = newY;
                return;
            }
        } 
        // Для наземных врагов - проверка что они на суше
        else if (enemy.type === 'land') {
            if (isPositionOnLand(grid, newX, newY)) {
                enemy.x = newX;
                enemy.y = newY;
                return;
            }
        }
        
        // Если коллизия - меняем направление
        let angle = Math.random() * Math.PI * 2;
        enemy.dx = Math.cos(angle) * ENEMY_SPEED;
        enemy.dy = Math.sin(angle) * ENEMY_SPEED;
    }
}

function checkSeaEnemyCollisionWithLand(grid, x, y) {
    let left = Math.floor(x / 8);
    let right = Math.floor((x + ENTITY_SIZE - 1) / 8);
    let top = Math.floor(y / 8);
    let bottom = Math.floor((y + ENTITY_SIZE - 1) / 8);

    for (let gy = top; gy <= bottom; gy++) {
        for (let gx = left; gx <= right; gx++) {
            if (gy >= 0 && gy < GRID_SIZE && gx >= 0 && gx < GRID_SIZE) {
                if (grid[gy][gx] === STATE_LAND) return true;
            }
        }
    }
    return false;
}