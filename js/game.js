// Sets up Phaser and runs a level: builds it, then watches for a win or a loss.

const GAME_WIDTH = 1926;
const GAME_HEIGHT = 606;

// Falling below this height counts as falling off the buildings.
const FALL_LIMIT = 565.5;

// The writing in the hand-drawn pictures is left of the middle, so shift it over to center it.
const DRAWING_SHIFT = 363;

const restartButton = document.getElementById('restart_game_btn');
const nextLevelButton = document.getElementById('next_level_btn');
const touchButtons = document.getElementById('touch');
const timeText = document.getElementById('time');
const bestText = document.getElementById('best');

class LevelScene extends Phaser.Scene {
    // Set once when the page loads, so it carries over when the level restarts.
    lossesInARow = 0;
    bestTimes = new BestTimes();

    // Runs first, every time the level starts or restarts.
    init(data) {
        this.levelNumber = data.levelNumber || 0;
        this.isOver = false;
        this.levelSeconds = 0;
    }

    preload() {
        // Without this, a picture that fails to download leaves a black screen and no explanation.
        this.load.on('loaderror', () => {
            document.querySelector('h1').textContent = 'The game did not load fully. Please refresh the page.';
        });
        this.load.image('sky', 'assets/background.png');
        this.load.image('platform', 'assets/platform.png');
        this.load.image('level1', 'assets/level1.png');
        this.load.atlas('characters', 'assets/texture.png', 'assets/texture.json');
        this.load.image('knife', 'assets/knife.png');
        this.load.image('youLose', 'assets/loser.png');
        this.load.image('youWin', 'assets/winner.png');
        this.load.image('playAgain', 'assets/playagain.png');
    }

    create() {
        const level = LEVELS[this.levelNumber];
        this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'sky').setScale(3);
        this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, level.picture);
        this.createWalks();

        const platforms = this.createPlatforms(level.platforms);
        this.player = new Player(this, level.playerStart.x, level.playerStart.y);
        this.walls = platforms.getChildren().map((platform) => platform.body); // What blocks the view
        this.targets = level.targets.map((target) => new Target(this, target));

        // These are set up once here. Phaser then checks them every frame by itself.
        this.physics.add.collider(this.player, platforms);
        this.physics.add.overlap(this.player, this.targets, this.touchTarget, null, this);

        this.setUpButtons();
        this.showTimes();
    }

    // One walking animation per look, named after the look.
    createWalks() {
        for (const [look, prefix] of Object.entries(LOOKS)) {
            if (this.anims.exists(look)) {
                continue; // Animations are kept when the level restarts
            }
            this.anims.create({
                key: look,
                frames: this.anims.generateFrameNames('characters', { prefix, start: 0, end: 3, zeroPad: 2 }),
                frameRate: 9,
                repeat: -1,
            });
        }
    }

    createPlatforms(blocks) {
        const platforms = this.physics.add.staticGroup();
        for (const { x, y, scaleX, scaleY } of blocks) {
            // Invisible but still solid: the level picture already shows the buildings
            platforms.create(x, y, 'platform').setVisible(false).setScale(scaleX, scaleY).refreshBody();
        }
        return platforms;
    }

    setUpButtons() {
        restartButton.hidden = true;
        nextLevelButton.hidden = true;
        touchButtons.hidden = false; // Only touchscreens show these, see style.css
        restartButton.onclick = () => this.startLevel(this.levelNumber);
        nextLevelButton.onclick = () => this.startLevel(this.levelNumber + 1);
    }

    startLevel(levelNumber) {
        this.scene.restart({ levelNumber });
    }

    // Phaser passes the time since the last frame in milliseconds.
    update(time, delta) {
        if (this.isOver) {
            return;
        }
        const seconds = delta / 1000;
        this.player.update(seconds);
        this.updateStopwatch(seconds);
        for (const target of this.targets) {
            target.update(seconds, this.player, this.walls);
        }
        const spotted = this.targets.some((target) => target.hasSpottedPlayer());
        if (spotted || this.player.y > FALL_LIMIT) {
            this.lose();
        }
    }

    // Starts with the player's first move, so nobody is timed while the page loads.
    updateStopwatch(seconds) {
        if (this.player.hasMoved) {
            this.levelSeconds += seconds;
            this.showTimes();
        }
    }

    showTimes() {
        const best = this.bestTimes.get(this.levelNumber);
        timeText.textContent = formatTime(this.levelSeconds);
        bestText.textContent = best === null ? '--' : formatTime(best);
    }

    // Phaser calls this on every frame that the player is touching a target.
    touchTarget(player, target) {
        if (this.isOver) {
            return;
        }
        const result = contactResult(player, target);
        if (result === 'caught') {
            this.lose();
        } else if (result === 'kill') {
            this.killTarget(target);
        }
    }

    killTarget(target) {
        this.targets.splice(this.targets.indexOf(target), 1);
        this.player.stab();
        target.die();
        if (this.targets.length === 0) {
            this.win();
        }
    }

    win() {
        this.endLevel();
        this.lossesInARow = 0;
        this.showDrawing('youWin');
        this.finishStopwatch();
        const hasNextLevel = this.levelNumber + 1 < LEVELS.length;
        (hasNextLevel ? nextLevelButton : restartButton).hidden = false;
    }

    finishStopwatch() {
        let message = 'Your time: ' + formatTime(this.levelSeconds);
        if (isFastest(this.levelSeconds, this.bestTimes.get(this.levelNumber))) {
            this.bestTimes.set(this.levelNumber, this.levelSeconds);
            message += '\nNew fastest time!';
        }
        this.showTimes();
        this.showMessage(message, GAME_HEIGHT - 120);
    }

    lose() {
        this.endLevel();
        this.player.setVisible(false);
        this.showDrawing('youLose');
        this.showDrawing('playAgain');
        this.lossesInARow++;
        if (deservesInsult(this.lossesInARow)) {
            this.showMessage('ur ass kid', GAME_HEIGHT - 30);
        }
        restartButton.hidden = false;
        // The drawing says "Click to play again", so clicking anywhere on the game works too.
        this.input.once('pointerdown', () => this.startLevel(this.levelNumber));
    }

    endLevel() {
        this.isOver = true;
        touchButtons.hidden = true; // Makes room for the restart button
        this.physics.pause();
        this.targets.forEach((target) => target.stop());
        this.player.stop();
    }

    showMessage(text, y) {
        this.add.text(GAME_WIDTH / 2, y, text, { fontSize: '40px', fill: '#fff', align: 'center' })
            .setOrigin(0.5).setDepth(SIGN_DEPTH);
    }

    showDrawing(key) {
        this.add.image(GAME_WIDTH / 2 + DRAWING_SHIFT, GAME_HEIGHT / 2, key).setDepth(SIGN_DEPTH);
    }
}

const game = new Phaser.Game({
    type: Phaser.AUTO,
    // FIT shrinks or grows the whole game to fill its box without stretching the picture.
    scale: {
        parent: 'game',
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    // Keeps pixel art sharp. Without it Phaser blends neighbouring pictures in texture.png
    // together, which drew faint lines above people's heads.
    pixelArt: true,
    physics: { default: 'arcade' },
    scene: LevelScene,
});
