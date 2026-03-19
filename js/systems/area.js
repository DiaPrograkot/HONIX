import { STATE_SEA, STATE_LAND, STATE_WALL, GRID_SIZE, ENTITY_SIZE, CELL_SIZE } from '../constants.js';

// Функция для поиска всех регионов (связанных областей)
function findRegions(grid) {
    let visited = Array(GRID_SIZE).fill()
        .map(() => Array(GRID_SIZE).fill(false));
    let regions = [];

    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (grid[y][x] === STATE_SEA && !visited[y][x]) {
                let region = [];
                let queue = [{ x, y }];
                visited[y][x] = true;

                while (queue.length) {
                    let { x: cx, y: cy } = queue.shift();
                    region.push({ x: cx, y: cy });

                    const neighbors = [
                        { x: cx + 1, y: cy },
                        { x: cx - 1, y: cy },
                        { x: cx, y: cy + 1 },
                        { x: cx, y: cy - 1 },
                    ];

                    for (let n of neighbors) {
                        if (
                            n.x >= 0 && n.x < GRID_SIZE &&
                            n.y >= 0 && n.y < GRID_SIZE &&
                            !visited[n.y][n.x] &&
                            grid[n.y][n.x] === STATE_SEA
                        ) {
                            visited[n.y][n.x] = true;
                            queue.push(n);
                        }
                    }
                }

                regions.push(region);
            }
        }
    }

    return regions;
}

// Проверка, есть ли враг в регионе
function hasEnemyInRegion(region, enemies, landEnemies) {
    // Проверяем морских врагов
    for (let e of enemies) {
        let enemyLeft = Math.floor(e.x / CELL_SIZE);
        let enemyRight = Math.floor((e.x + ENTITY_SIZE - 1) / CELL_SIZE);
        let enemyTop = Math.floor(e.y / CELL_SIZE);
        let enemyBottom = Math.floor((e.y + ENTITY_SIZE - 1) / CELL_SIZE);

        for (let gy = enemyTop; gy <= enemyBottom; gy++) {
            for (let gx = enemyLeft; gx <= enemyRight; gx++) {
                for (let cell of region) {
                    if (cell.x === gx && cell.y === gy) {
                        return true;
                    }
                }
            }
        }
    }

    // Проверяем наземных врагов
    for (let e of landEnemies) {
        let enemyLeft = Math.floor(e.x / CELL_SIZE);
        let enemyRight = Math.floor((e.x + ENTITY_SIZE - 1) / CELL_SIZE);
        let enemyTop = Math.floor(e.y / CELL_SIZE);
        let enemyBottom = Math.floor((e.y + ENTITY_SIZE - 1) / CELL_SIZE);

        for (let gy = enemyTop; gy <= enemyBottom; gy++) {
            for (let gx = enemyLeft; gx <= enemyRight; gx++) {
                for (let cell of region) {
                    if (cell.x === gx && cell.y === gy) {
                        return true;
                    }
                }
            }
        }
    }

    return false;
}

export function closeArea(grid, trail, enemies, landEnemies) {
    if (!trail || trail.length < 2) return 0;

    // Сохраняем копию трейла
    const currentTrail = [...trail];

    // Временно превращаем след в стены для разделения областей
    currentTrail.forEach(p => {
        if (grid[p.y] && grid[p.y][p.x] !== undefined) {
            grid[p.y][p.x] = STATE_WALL;
        }
    });

    // Находим все регионы (области моря)
    let regions = findRegions(grid);

    // Находим самый большой регион
    let maxRegion = null;
    let maxSize = 0;
    let maxIndex = -1;

    for (let i = 0; i < regions.length; i++) {
        if (regions[i].length > maxSize) {
            maxSize = regions[i].length;
            maxRegion = regions[i];
            maxIndex = i;
        }
    }

    // Возвращаем след обратно в сушу
    currentTrail.forEach(p => {
        if (grid[p.y] && grid[p.y][p.x] !== undefined) {
            grid[p.y][p.x] = STATE_LAND;
        }
    });

    let captured = 0;

    // Все регионы кроме самого большого становятся сушей,
    // но только если в них нет врагов
    for (let i = 0; i < regions.length; i++) {
        if (i === maxIndex) continue;

        // Проверяем, есть ли враги в этом регионе
        const hasEnemy = hasEnemyInRegion(regions[i], enemies, landEnemies);

        if (!hasEnemy) {
            // Если врагов нет, превращаем регион в сушу
            for (let cell of regions[i]) {
                if (grid[cell.y] && grid[cell.y][cell.x] === STATE_SEA) {
                    grid[cell.y][cell.x] = STATE_LAND;
                    captured++;
                }
            }
        }
    }

    return captured;
}