// The people in the game: the player and the targets.

const CHARACTER_SCALE = 1.3;

// The name each character's walking frames start with in assets/texture.json.
const LOOKS = {
    player: 'playerWalkRight',
    police: 'policeOfficerWalk',
    redCivilian: 'redCivilianWalkRight',
    greenCivilian: 'greenCivilianWalkRight',
};

// What the player and the targets have in common: a body, a direction and a walk.
class Character extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, look) {
        super(scene, x, y, 'characters', LOOKS[look] + '00');
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setScale(CHARACTER_SCALE);
        this.look = look;
        this.facing = RIGHT;
    }

    walk(facing, speed) {
        this.facing = facing;
        this.setVelocityX(speed * facing);
        this.setFlipX(facing === LEFT); // The art is drawn facing right
        this.play(this.look, true);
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
        this.jumpsUsed = 0;

        this.arrows = scene.input.keyboard.createCursorKeys();
        this.letters = scene.input.keyboard.addKeys('A, D');
        this.arrows.space.on('down', this.jump, this);
    }

    update() {
        // The speed check matters: right after a jump the body can still count as touching
        // the ground for a moment, and resetting then would give away an extra jump.
        if (this.body.touching.down && this.body.velocity.y >= 0) {
            this.jumpsUsed = 0;
        }

        if (this.arrows.left.isDown || this.letters.A.isDown) {
            this.walk(LEFT, this.speed);
        } else if (this.arrows.right.isDown || this.letters.D.isDown) {
            this.walk(RIGHT, this.speed);
        } else {
            this.stand();
        }
    }

    jump() {
        const onGround = this.body.touching.down;
        if (this.body.enable && canJump(onGround, this.jumpsUsed)) {
            this.setVelocityY(-jumpSpeed(onGround)); // Up is negative in Phaser
            this.jumpsUsed++;
        }
    }
}

// Someone to sneak up on. Walks back and forth between two points.
class Target extends Character {
    constructor(scene, { look, y, left, right, speed }) {
        super(scene, left, y, look);
        this.left = left;
        this.right = right;
        this.speed = speed;
    }

    update() {
        this.walk(patrolFacing(this.x, this.left, this.right, this.facing), this.speed);
    }
}
