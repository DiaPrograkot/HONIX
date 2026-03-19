export class InputHandler {
    constructor() {
        this.keys = {};
        this.direction = null;
        this.onSpacePress = null;
        this.onDirectionChange = null;
        
        this.setupListeners();
    }
    
    setupListeners() {
        document.addEventListener("keydown", (e) => {
            if (e.key === " ") {
                e.preventDefault();
                this.onSpacePress?.();
            }
            
            if (e.key.startsWith("Arrow")) {
                e.preventDefault();
                if (!this.keys[e.key]) {
                    this.keys[e.key] = true;
                    this.updateDirection(e.key);
                }
            }
        });
        
        document.addEventListener("keyup", (e) => {
            if (e.key.startsWith("Arrow")) {
                this.keys[e.key] = false;
            }
        });
    }
    
    updateDirection(key) {
        switch (key) {
            case "ArrowUp": this.direction = "up"; break;
            case "ArrowDown": this.direction = "down"; break;
            case "ArrowLeft": this.direction = "left"; break;
            case "ArrowRight": this.direction = "right"; break;
        }
        this.onDirectionChange?.(this.direction);
    }
    
    resetDirection() {
        this.direction = null;
    }
}