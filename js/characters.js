// The people in the game: the player and the targets.

const CHARACTER_SCALE = 1.3;

// The name each character's walking frames start with in assets/texture.json.
const LOOKS = {
    player: 'playerWalkRight',
    police: 'policeOfficerWalk',
    redCivilian: 'redCivilianWalkRight',
    greenCivilian: 'greenCivilianWalkRight',
};

// How far each kind of target can see. Police are the sharp ones.
const SIGHT_RANGE = {
    police: 260,
    redCivilian: 190,
    greenCivilian: 190,
};

const CALM_COLOR = 0xfff3a0;
const ALARMED_COLOR = 0xff4040;

// What gets drawn on top of what. The level itself is at 0.
const VIEW_DEPTH = 1;
const CHARACTER_DEPTH = 2;
const SIGN_DEPTH = 3;

// What the player and the targets have in common: a body, a direction, eyes and a walk.
class Character extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, look) {
        super(scene, x, y, 'characters', LOOKS[look] + '00');
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setScale(CHARACTER_SCALE);
        this.setDepth(CHARACTER_DEPTH);
        this.look = look;
        this.facing = RIGHT;
    }

    walk(facing, speed) {
        this.facing = facing;
        this.setVelocityX(speed * facing);
        this.setFlipX(facing === LEFT); // The art is drawn facing right
        this.play(this.look, true);
    }

    // Where this character looks from, and which way.
    eyes() {
        return { x: this.x, y: this.y - this.displayHeight * 0.35, facing: this.facing };
    }

    stand() {
        this.setVelocityX(0);
        this.stop();
        this.setFrame(LOOKS[this.look] + '00');
    }
}

// The assassin. Reads the keyboard and keeps track of its own jumps.
class Player extends Character {
    constructor(scene, x, y) {
        super(scene, x, y, 'player');
        this.setGravityY(4000); // Gravity is per character, so the targets don't fall
        this.speed = 400;
        this.sprintSpeed = 560;
        this.jumpsUsed = 0;
        this.sprint = { used: 0, tired: false, sprinting: false };
        this.sprintBar = scene.add.graphics().setDepth(SIGN_DEPTH);
        this.knife = scene.add.image(0, 0, 'knife').setScale(2).setDepth(SIGN_DEPTH).setVisible(false);

        this.arrows = scene.input.keyboard.createCursorKeys();
        this.letters = scene.input.keyboard.addKeys('A, D');
        this.arrows.space.on('down', this.jump, this);
    }

    update(seconds) {
        // The speed check matters: right after a jump the body can still count as touching
        // the ground for a moment, and resetting then would give away an extra jump.
        if (this.body.touching.down && this.body.velocity.y >= 0) {
            this.jumpsUsed = 0;
        }

        const left = this.arrows.left.isDown || this.letters.A.isDown;
        const right = this.arrows.right.isDown || this.letters.D.isDown;
        // Standing still with Shift held shouldn't use up any sprint
        this.sprint = nextSprint(this.sprint, this.arrows.shift.isDown && (left || right), seconds);
        const speed = this.sprint.sprinting ? this.sprintSpeed : this.speed;

        if (left) {
            this.walk(LEFT, speed);
        } else if (right) {
            this.walk(RIGHT, speed);
        } else {
            this.stand();
        }
        this.drawSprintBar();
    }

    // A small bar over your head showing the sprint you have left. Hidden while it is full.
    drawSprintBar() {
        this.sprintBar.clear();
        if (this.sprint.used === 0) {
            return;
        }
        const width = 40;
        const x = this.x - width / 2;
        const y = this.y - this.displayHeight / 2 - 14;
        const left = 1 - this.sprint.used / SPRINT_SECONDS;
        this.sprintBar.fillStyle(0x000000, 0.5).fillRect(x, y, width, 6);
        this.sprintBar.fillStyle(this.sprint.tired ? ALARMED_COLOR : 0xffffff).fillRect(x, y, width * left, 6);
    }

    // A quick jab: the knife shoots out from the hand and comes back.
    stab() {
        const handX = this.x + 10 * this.facing;
        this.knife.setPosition(handX, this.y + 10).setFlipX(this.facing === LEFT).setVisible(true);
        this.scene.tweens.add({
            targets: this.knife,
            x: handX + 24 * this.facing,
            duration: 80,
            yoyo: true,
            onComplete: () => this.knife.setVisible(false),
        });
    }

    jump() {
        const onGround = this.body.touching.down;
        if (this.body.enable && canJump(onGround, this.jumpsUsed)) {
            this.setVelocityY(-jumpSpeed(onGround)); // Up is negative in Phaser
            this.jumpsUsed++;
        }
    }
}

// Someone to sneak up on. Walks back and forth between two points, watching what's ahead.
class Target extends Character {
    constructor(scene, { look, y, left, right, speed }) {
        super(scene, left, y, look);
        this.left = left;
        this.right = right;
        this.speed = speed;
        this.range = SIGHT_RANGE[look];
        this.alert = 0; // 0 is calm and 1 means they spotted you
        this.view = scene.add.graphics().setDepth(VIEW_DEPTH);
        this.warning = scene.add.text(0, 0, '!', { fontSize: '40px', fontStyle: 'bold', fill: '#ff4040' })
            .setOrigin(0.5, 1).setDepth(SIGN_DEPTH).setVisible(false);
    }

    update(seconds, player, walls) {
        this.alert = nextAlert(this.alert, this.sees(player, walls), seconds);
        if (this.alert > 0) {
            this.stand(); // Stop and stare until they calm down
        } else {
            this.walk(patrolFacing(this.x, this.left, this.right, this.facing), this.speed);
        }
        this.drawView(walls);
        this.warning.setPosition(this.x, this.y - this.displayHeight / 2).setVisible(this.alert > 0);
    }

    // Seeing either the head or the middle of the player is enough.
    sees(player, walls) {
        const points = [player.eyes(), { x: player.x, y: player.y }];
        return points.some((point) => canSee(this.eyes(), point, this.range, walls));
    }

    hasSpottedPlayer() {
        return this.alert === 1;
    }

    drawView(walls) {
        const color = this.alert > 0 ? ALARMED_COLOR : CALM_COLOR;
        this.view.clear().fillStyle(color, 0.3).fillPoints(viewOutline(this.eyes(), this.range, walls), true);
    }

    // Falls over, fades out, then is removed.
    die() {
        this.disableBody(); // So nothing can touch them while they fall
        this.stop();
        this.view.destroy();
        this.warning.destroy();
        this.scene.tweens.add({
            targets: this,
            angle: 90 * this.facing,
            y: this.y + this.displayHeight / 3,
            alpha: 0,
            duration: 500,
            onComplete: () => this.destroy(),
        });
    }
}
