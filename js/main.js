import { Game } from './game.js';

// Получаем ссылки на элементы DOM
const canvas = document.getElementById("game");
const menuOverlay = document.getElementById("menuOverlay");
const levelTransition = document.getElementById("levelTransition");
const menuCurrentScore = document.getElementById("menuCurrentScore");
const menuHighScore = document.getElementById("menuHighScore");
const gameScore = document.getElementById("score");

// Создаем игру
const game = new Game(
    canvas,
    {
        menuOverlay,
        levelTransition,
        menuCurrentScore,
        menuHighScore,
        gameScore
    },
    "livesGrid"
);

// Запускаем игровой цикл
game.update();