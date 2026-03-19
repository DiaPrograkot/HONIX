export class LivesManager {
    constructor(containerId, maxLives) {
        this.container = document.getElementById(containerId);
        this.maxLives = maxLives;
        this.createLives();
    }
    
    createLives() {
        this.container.innerHTML = "";
        
        for (let i = 0; i < this.maxLives; i++) {
            const lifeDiv = document.createElement("div");
            lifeDiv.className = "life";
            lifeDiv.id = `life-${i}`;
            this.container.appendChild(lifeDiv);
        }
    }
    
    update(lives) {
        for (let i = 0; i < this.maxLives; i++) {
            const lifeDiv = document.getElementById(`life-${i}`);
            if (i < lives) {
                lifeDiv.classList.remove("life-lost");
            } else {
                lifeDiv.classList.add("life-lost");
            }
        }
    }
}