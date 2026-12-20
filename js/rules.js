// The rules of the game as plain functions. Nothing in here knows about Phaser,
// so every rule can be tested on its own (see tests/).

// Directions are numbers so they can be multiplied: speed * LEFT moves left.
const LEFT = -1;
const RIGHT = 1;

const MAX_JUMPS = 2;

// How far up and down people see: for every step forward, the view opens this much each way.
const VIEW_SPREAD = 0.35;

// How long someone has to see you before you are caught, and how long they take to calm down.
const ALERT_SECONDS = 0.5;
const CALM_SECONDS = 1;

// How long you can sprint before getting tired. Resting is twice as fast.
const SPRINT_SECONDS = 2;
const REST_SPEED = 2;

// Decides what happens when the player touches a target. Both need an x and a facing.
//   'kill'    - you came up behind them
//   'caught'  - you ran into them face to face
//   'nothing' - anything else, like bumping into each other back to back
function contactResult(player, target) {
    // Multiplying by the direction lets one check work for both left and right.
    const playerIsBehind = (target.x - player.x) * target.facing >= 0;
    const sameWay = player.facing === target.facing;
    if (playerIsBehind && sameWay) {
        return 'kill';
    }
    if (!playerIsBehind && !sameWay) {
        return 'caught';
    }
    return 'nothing';
}

// Losing this many times in a row earns you an insult.
const INSULT_LOSSES = 3;

function deservesInsult(lossesInARow) {
    return lossesInARow >= INSULT_LOSSES;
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

// How far along the line between two points the first wall is: 0 is the start and 1 is the
// end, so 1 means nothing is in the way. Walls need left, right, top and bottom.
function clearFraction(from, to, walls) {
    let nearest = 1;
    for (const wall of walls) {
        // Work out when the line is between the wall's sides, then between its top and bottom.
        // It is inside the wall only while both are true.
        const [enterX, leaveX] = timeBetween(from.x, to.x, wall.left, wall.right);
        const [enterY, leaveY] = timeBetween(from.y, to.y, wall.top, wall.bottom);
        const enter = Math.max(enterX, enterY, 0);
        const leave = Math.min(leaveX, leaveY);
        if (enter < leave) {
            nearest = Math.min(nearest, enter);
        }
    }
    return nearest;
}

// When something moving from start (time 0) to end (time 1) is between low and high.
function timeBetween(start, end, low, high) {
    if (start === end) {
        // It never moves, so it is either always between them or never
        return start > low && start < high ? [-Infinity, Infinity] : [Infinity, -Infinity];
    }
    const a = (low - start) / (end - start);
    const b = (high - start) / (end - start);
    return [Math.min(a, b), Math.max(a, b)];
}

// Can someone with these eyes (x, y and facing) see a point?
function canSee(eyes, point, range, walls) {
    const ahead = (point.x - eyes.x) * eyes.facing;
    const upOrDown = Math.abs(point.y - eyes.y);
    return ahead > 0
        && Math.hypot(ahead, upOrDown) <= range
        && upOrDown <= ahead * VIEW_SPREAD
        && clearFraction(eyes, point, walls) === 1;
}

// The corners of the area someone can see, for drawing it. Uses the same wall check as
// canSee, so what you see on screen is what they really see.
function viewOutline(eyes, range, walls) {
    const RAYS = 64; // With fewer, the view visibly cuts across the corners of walls
    const widest = Math.atan(VIEW_SPREAD);
    const outline = [{ x: eyes.x, y: eyes.y }];
    for (let i = 0; i <= RAYS; i++) {
        const angle = -widest + (2 * widest * i) / RAYS;
        const reach = { x: Math.cos(angle) * range * eyes.facing, y: Math.sin(angle) * range };
        const end = { x: eyes.x + reach.x, y: eyes.y + reach.y };
        const clear = clearFraction(eyes, end, walls);
        outline.push({ x: eyes.x + reach.x * clear, y: eyes.y + reach.y * clear });
    }
    return outline;
}

// How alarmed someone is, from 0 (calm) to 1 (they spotted you).
function nextAlert(alert, seesPlayer, seconds) {
    const change = seesPlayer ? seconds / ALERT_SECONDS : -seconds / CALM_SECONDS;
    return Math.min(1, Math.max(0, alert + change));
}

// Keeps track of sprinting. used is how many seconds of sprint are spent. Once it all runs
// out you are tired, and can't sprint again until you have fully rested.
function nextSprint({ used, tired }, wantsToSprint, seconds) {
    const sprinting = wantsToSprint && !tired;
    const change = sprinting ? seconds : -seconds * REST_SPEED;
    const nowUsed = Math.min(SPRINT_SECONDS, Math.max(0, used + change));
    return {
        used: nowUsed,
        tired: nowUsed === SPRINT_SECONDS || (tired && nowUsed > 0),
        sprinting,
    };
}

// Turns seconds into text like 9.50 or 1:05.20.
function formatTime(seconds) {
    // Round first, so 59.999 becomes 1:00.00 and not 60.00
    const hundredths = Math.round(seconds * 100);
    const minutes = Math.floor(hundredths / 6000);
    const rest = ((hundredths % 6000) / 100).toFixed(2);
    return minutes > 0 ? minutes + ':' + rest.padStart(5, '0') : rest;
}

// best is null when nobody has finished the level yet.
function isFastest(seconds, best) {
    return best === null || seconds < best;
}
