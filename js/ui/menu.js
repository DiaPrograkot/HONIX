export class MenuManager {
    constructor(menuOverlay, levelTransitionDiv, scoreElements) {
        this.menuOverlay = menuOverlay;
        this.levelTransitionDiv = levelTransitionDiv;
        this.menuCurrentScore = scoreElements.currentScore;
        this.menuHighScore = scoreElements.highScore;
        this.gameScoreSpan = scoreElements.gameScore;
    }
    
    show() {
        this.menuOverlay.classList.remove('hidden');
    }
    
    hide() {
        this.menuOverlay.classList.add('hidden');
    }
    
    updateScores(totalScore, highScore) {
        if (this.menuCurrentScore) {
            this.menuCurrentScore.textContent = Math.floor(totalScore);
        }
        if (this.menuHighScore) {
            this.menuHighScore.textContent = highScore;
        }
        if (this.gameScoreSpan) {
            this.gameScoreSpan.textContent = Math.floor(totalScore);
        }
    }
    
    showLevelTransition() {
        this.levelTransitionDiv.classList.add('active');
    }
    
    hideLevelTransition() {
        this.levelTransitionDiv.classList.remove('active');
    }
}