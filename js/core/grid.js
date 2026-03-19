import { STATE_SEA, STATE_LAND, STATE_TRAIL, STATE_WALL, GRID_SIZE } from '../constants.js';

export function createEmptyGrid() {
    return Array(GRID_SIZE).fill()
        .map(() => Array(GRID_SIZE).fill(STATE_SEA));
}

export function initializeBaseLand(grid) {
    // Верхняя и нижняя границы
    for (let x = 0; x < GRID_SIZE; x++) {
        for (let y = 0; y < 3; y++) grid[y][x] = STATE_LAND;
        for (let y = GRID_SIZE - 3; y < GRID_SIZE; y++) grid[y][x] = STATE_LAND;
    }
    
    // Левая и правая границы
    for (let y = 3; y < GRID_SIZE - 3; y++) {
        for (let x = 0; x < 3; x++) grid[y][x] = STATE_LAND;
        for (let x = GRID_SIZE - 3; x < GRID_SIZE; x++) grid[y][x] = STATE_LAND;
    }
    
    return grid;
}

export function countLand(grid) {
    let land = 0;
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (grid[y][x] === STATE_LAND) land++;
        }
    }
    return land;
}

export function findRegions(grid) {
    let visited = Array(GRID_SIZE).fill()
        .map(() => Array(GRID_SIZE).fill(false));
    let regions = [];

    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (grid[y][x] === STATE_SEA && !visited[y][x]) {
                let region = floodFill(grid, visited, x, y);
                regions.push(region);
            }
        }
    }
    
    return regions;
}

function floodFill(grid, visited, startX, startY) {
    let region = [];
    let queue = [{ x: startX, y: startY }];
    visited[startY][startX] = true;

    while (queue.length) {
        let { x, y } = queue.shift();
        region.push({ x, y });

        const neighbors = [
            { x: x + 1, y }, { x: x - 1, y },
            { x, y: y + 1 }, { x, y: y - 1 }
        ];

        for (let n of neighbors) {
            if (n.x >= 0 && n.x < GRID_SIZE && n.y >= 0 && n.y < GRID_SIZE &&
                !visited[n.y][n.x] && grid[n.y][n.x] === STATE_SEA) {
                visited[n.y][n.x] = true;
                queue.push(n);
            }
        }
    }
    
    return region;
}