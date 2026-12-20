// The rules of the game as plain functions. Nothing in here knows about Phaser,
// so every rule can be tested on its own (see tests/).

// Directions are numbers so they can be multiplied: speed * LEFT moves left.
const LEFT = -1;
const RIGHT = 1;

const MAX_JUMPS = 2;

// Decides what happens when the player touches a target. Both need an x and a facing.
//   'kill'   - you came up behind them
//   'caught' - you were facing opposite ways, so they saw you
//   'miss'   - you are walking the same way but in front of them, so nothing happens
function contactResult(player, target) {
    if (player.facing !== target.facing) {
        return 'caught';
    }
    // Multiplying by the direction lets one check work for both left and right.
    const playerIsBehind = (target.x - player.x) * target.facing >= 0;
    return playerIsBehind ? 'kill' : 'miss';
}

// Which way someone patrolling between two points should face now.
function patrolFacing(x, left, right, facing) {
    if (x <= left) {
        return RIGHT;
    }
    if (x >= right) {
        return LEFT;
    }
    return facing;
}

// The first jump is from the ground, and you get one more in the air.
function canJump(onGround, jumpsUsed) {
    return onGround || jumpsUsed < MAX_JUMPS;
}

// The second jump is a bit weaker than the first.
function jumpSpeed(onGround) {
    return onGround ? 1200 : 1000;
}
