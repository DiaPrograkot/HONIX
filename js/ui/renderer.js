import { CELL_SIZE, ENTITY_SIZE, COLORS, STATE_LAND, STATE_TRAIL } from '../constants.js';

export class Renderer {
    constructor(canvas) {
        this.ctx = canvas.getContext('2d');
        this.canvas = canvas;
    }
    
    drawGrid(grid) {
        for (let y = 0; y < grid.length; y++) {
            for (let x = 0; x < grid[0].length; x++) {
                if (grid[y][x] === STATE_LAND) {
                    this.ctx.fillStyle = COLORS.LAND;
                    this.ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
                }
            }
        }
    }
    
    drawTrail(grid, trail) {
        // Рисуем клетки следа
        for (let y = 0; y < grid.length; y++) {
            for (let x = 0; x < grid[0].length; x++) {
                if (grid[y][x] === STATE_TRAIL) {
                    this.ctx.fillStyle = COLORS.TRAIL;
                    this.ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
                }
            }
        }
        
        // Рисуем соединения между клетками следа
        if (trail.length < 2) return;
        
        this.ctx.fillStyle = COLORS.TRAIL;
        
        for (let i = 0; i < trail.length - 1; i++) {
            const p1 = trail[i];
            const p2 = trail[i + 1];
            
            if (grid[p1.y][p1.x] !== STATE_TRAIL || grid[p2.y][p2.x] !== STATE_TRAIL) {
                continue;
            }
            
            const x1 = p1.x * CELL_SIZE + CELL_SIZE / 2;
            const y1 = p1.y * CELL_SIZE + CELL_SIZE / 2;
            const x2 = p2.x * CELL_SIZE + CELL_SIZE / 2;
            const y2 = p2.y * CELL_SIZE + CELL_SIZE / 2;
            
            const dx = x2 - x1;
            const dy = y2 - y1;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx);
            
            this.ctx.save();
            this.ctx.translate(x1, y1);
            this.ctx.rotate(angle);
            this.ctx.fillRect(0, -ENTITY_SIZE / 2, distance, ENTITY_SIZE);
            this.ctx.restore();
        }
    }
    
    drawPlayer(player) {
        this.ctx.fillStyle = COLORS.PLAYER;
        this.ctx.fillRect(
            player.x * CELL_SIZE + (CELL_SIZE - ENTITY_SIZE) / 2,
            player.y * CELL_SIZE + (CELL_SIZE - ENTITY_SIZE) / 2,
            ENTITY_SIZE,
            ENTITY_SIZE
        );
    }
    
    drawEnemies(enemies, landEnemies) {
        // Морские враги
        this.ctx.fillStyle = COLORS.SEA_ENEMY;
        enemies.forEach(e => {
            this.ctx.fillRect(e.x, e.y, ENTITY_SIZE, ENTITY_SIZE);
        });
        
        // Наземные враги
        this.ctx.fillStyle = COLORS.LAND_ENEMY;
        landEnemies.forEach(e => {
            this.ctx.fillRect(e.x, e.y, ENTITY_SIZE, ENTITY_SIZE);
        });
    }
    
    drawBorder() {
        this.ctx.strokeStyle = COLORS.BORDER;
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}