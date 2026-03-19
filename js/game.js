import { GAME_STATE, STATE_SEA, STATE_LAND, STATE_TRAIL, STATE_WALL } from './constants.js';
import { CELL_SIZE, GRID_SIZE, ENTITY_SIZE, ENEMY_SPEED, MOVE_INTERVAL, LEVEL_TRANSITION_DURATION, POINTS_PER_CELL, BASE_ENEMY_COUNT, MAX_LIVES } from './constants.js';
import { config, saveHighScore, resetGameConfig } from './config.js';
import { createEmptyGrid, initializeBaseLand, countLand } from './core/grid.js';
import { createPlayer, resetPlayer, checkTrailCollision } from './entities/player.js';
import { createSeaEnemy, createLandEnemy, moveEnemy } from './entities/enemy.js';
import { checkPlayerEnemyCollision, checkEnemyTrailCollision } from './systems/collision.js';
import { closeArea } from './systems/area.js';
import { Renderer } from './ui/renderer.js';
import { MenuManager } from './ui/menu.js';
import { LivesManager } from './ui/lives.js';
import { InputHandler } from './input/keyboard.js';

export class Game {
    constructor(canvas, menuElements, livesContainerId) {
        console.log('Game constructor started');
        
        if (!canvas) {
            throw new Error('Canvas is required for Game');
        }
        
        this.canvas = canvas;
        
        try {
            this.renderer = new Renderer(canvas);
            console.log('Renderer created');
        } catch (error) {
            console.error('Failed to create Renderer:', error);
            throw error;
        }
        
        this.menuManager = new MenuManager(
            menuElements.menuOverlay,
            menuElements.levelTransition,
            {
                currentScore: menuElements.menuCurrentScore,
                highScore: menuElements.menuHighScore,
                gameScore: menuElements.gameScore
            }
        );
        
        this.livesManager = new LivesManager(livesContainerId, MAX_LIVES);
        this.inputHandler = new InputHandler();
        
        this.state = GAME_STATE.MENU;
        this.grid = [];
        this.player = null;
        this.enemies = [];
        this.landEnemies = [];
        
        this.lastMoveTime = 0;
        this.currentLevel = 1;
        
        this.setupCallbacks();
        this.initialize();
        
        console.log('Game constructor finished');
    }
    
    setupCallbacks() {
        this.inputHandler.onSpacePress = () => {
            if (this.state === GAME_STATE.MENU || this.state === GAME_STATE.GAME_OVER) {
                this.startNewGame();
            }
        };
        
        this.inputHandler.onDirectionChange = (direction) => {
            if (this.state === GAME_STATE.PLAYING && this.player) {
                this.player.direction = direction;
            }
        };
    }
    
    initialize() {
        this.menuManager.show();
        this.menuManager.updateScores(config.totalScore, config.highScore);
        this.livesManager.update(config.lives);
    }
    
    startNewGame() {
        resetGameConfig();
        this.state = GAME_STATE.PLAYING;
        this.currentLevel = 1;
        this.livesManager.update(config.lives);
        this.initLevel();
        this.menuManager.hide();
        this.menuManager.updateScores(config.totalScore, config.highScore);
    }
    
    initLevel() {
        this.grid = createEmptyGrid();
        this.grid = initializeBaseLand(this.grid);
        
        this.player = createPlayer(2, 2);
        this.enemies = [];
        this.landEnemies = [];
        
        // Создаем морских врагов
        const seaEnemyCount = BASE_ENEMY_COUNT + (this.currentLevel - 1);
        for (let i = 0; i < seaEnemyCount; i++) {
            this.enemies.push(createSeaEnemy(this.canvas.width, this.canvas.height));
        }
        
        // Создаем наземного врага
        const landEnemy = createLandEnemy(this.grid, this.canvas.width, this.canvas.height);
        if (landEnemy) {
            this.landEnemies.push(landEnemy);
        }
    }
    
    handleDeath() {
        if (this.state !== GAME_STATE.PLAYING) return;
        
        config.lives--;
        this.livesManager.update(config.lives);
        
        if (config.lives <= 0) {
            this.state = GAME_STATE.GAME_OVER;
            saveHighScore(config.totalScore);
            this.menuManager.updateScores(config.totalScore, config.highScore);
            this.menuManager.show();
        } else {
            resetPlayer(this.player, this.grid);
        }
    }
    
    transitionToNextLevel() {
        if (this.state !== GAME_STATE.PLAYING) return;
        
        this.state = GAME_STATE.LEVEL_TRANSITION;
        this.menuManager.showLevelTransition();
        
        setTimeout(() => {
            this.currentLevel++;
            this.initLevel();
            this.menuManager.hideLevelTransition();
            this.state = GAME_STATE.PLAYING;
        }, LEVEL_TRANSITION_DURATION);
    }
    
    checkLevelComplete() {
        const currentLand = countLand(this.grid);
        const percent = (currentLand / (GRID_SIZE * GRID_SIZE)) * 100;
        
        if (parseFloat(percent) >= 80) {
            this.transitionToNextLevel();
        }
    }
    
    updatePlayer() {
        if (!this.player || !this.player.direction) return;
        
        let newX = this.player.x;
        let newY = this.player.y;
        
        switch (this.player.direction) {
            case "up": newY--; break;
            case "down": newY++; break;
            case "left": newX--; break;
            case "right": newX++; break;
            default: return;
        }
        
        // Проверка границ
        if (newX < 0 || newX >= GRID_SIZE || newY < 0 || newY >= GRID_SIZE) {
            return;
        }
        
        const newCell = this.grid[newY][newX];
        
        // Логика движения по разным типам клеток
        if (this.player.isOnLand && newCell === STATE_LAND) {
            // Движение по суше
            this.player.x = newX;
            this.player.y = newY;
            return;
        }
        
        if (this.player.isOnLand && newCell === STATE_SEA) {
            // Вход в воду - начинаем след
            this.player.trail = [{ x: this.player.x, y: this.player.y }];
            this.player.x = newX;
            this.player.y = newY;
            this.player.trail.push({ x: newX, y: newY });
            this.grid[newY][newX] = STATE_TRAIL;
            this.player.isOnLand = false;
            return;
        }
        
        if (!this.player.isOnLand && newCell === STATE_SEA) {
            // Движение по воде
            if (checkTrailCollision(this.player, newX, newY)) {
                this.handleDeath();
                return;
            }
            this.player.x = newX;
            this.player.y = newY;
            this.player.trail.push({ x: newX, y: newY });
            this.grid[newY][newX] = STATE_TRAIL;
            return;
        }
        
        if (!this.player.isOnLand && newCell === STATE_TRAIL) {
            // Столкновение со своим следом
            if (this.player.trail.length > 2 &&
                (this.player.trail[this.player.trail.length - 2].x !== newX ||
                 this.player.trail[this.player.trail.length - 2].y !== newY)) {
                
                this.player.x = newX;
                this.player.y = newY;
                this.player.trail.push({ x: newX, y: newY });
                
                // Закрытие области
                const captured = closeArea(
                    this.grid, 
                    this.player.trail, 
                    this.enemies, 
                    this.landEnemies
                );
                
                if (captured > 0) {
                    const points = Math.floor(captured * POINTS_PER_CELL);
                    config.totalScore += points;
                    this.menuManager.updateScores(config.totalScore, config.highScore);
                    saveHighScore(config.totalScore);
                }
                
                this.player.trail = [];
                this.player.isOnLand = true;
            } else {
                this.handleDeath();
            }
            return;
        }
        
        if (!this.player.isOnLand && newCell === STATE_LAND) {
            // Возвращение на сушу
            this.player.x = newX;
            this.player.y = newY;
            this.player.trail.push({ x: newX, y: newY });
            
            // Закрытие области
            const captured = closeArea(
                this.grid, 
                this.player.trail, 
                this.enemies, 
                this.landEnemies
            );
            
            if (captured > 0) {
                const points = Math.floor(captured * POINTS_PER_CELL);
                config.totalScore += points;
                this.menuManager.updateScores(config.totalScore, config.highScore);
                saveHighScore(config.totalScore);
            }
            
            this.player.trail = [];
            this.player.isOnLand = true;
            return;
        }
        
        if (this.player.isOnLand && newCell === STATE_TRAIL) {
            // Смерть при попытке зайти на след с суши
            this.handleDeath();
        }
    }
    
    update() {
        if (this.state === GAME_STATE.PLAYING) {
            // Движение игрока
            const now = Date.now();
            if (now - this.lastMoveTime > MOVE_INTERVAL) {
                this.updatePlayer();
                this.lastMoveTime = now;
            }
            
            // Движение врагов
            this.enemies.forEach(e => moveEnemy(e, this.grid, this.canvas.width, this.canvas.height));
            this.landEnemies.forEach(e => moveEnemy(e, this.grid, this.canvas.width, this.canvas.height));
            
            // Проверка столкновений
            if (checkPlayerEnemyCollision(this.player, this.enemies, this.landEnemies)) {
                this.handleDeath();
            }
            
            for (let e of this.enemies) {
                if (checkEnemyTrailCollision(e, this.grid)) {
                    this.handleDeath();
                    break;
                }
            }
            
            this.checkLevelComplete();
            
            // Отрисовка
            this.renderer.clear();
            this.renderer.drawGrid(this.grid);
            this.renderer.drawTrail(this.grid, this.player.trail);
            this.renderer.drawPlayer(this.player);
            this.renderer.drawEnemies(this.enemies, this.landEnemies);
            this.renderer.drawBorder();
            
            this.menuManager.updateScores(config.totalScore, config.highScore);
        }
        
        requestAnimationFrame(() => this.update());
    }
}