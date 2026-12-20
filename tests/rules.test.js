// Tests for the game rules. Each test is a name and a function that throws if something is wrong.

function expectEqual(actual, expected) {
    if (actual !== expected) {
        throw new Error('expected ' + expected + ' but got ' + actual);
    }
}

const tests = {
    'sneaking up from behind is a kill, walking right': () =>
        expectEqual(contactResult({ x: 100, facing: RIGHT }, { x: 120, facing: RIGHT }), 'kill'),

    'sneaking up from behind is a kill, walking left': () =>
        expectEqual(contactResult({ x: 120, facing: LEFT }, { x: 100, facing: LEFT }), 'kill'),

    'walking into someone who is facing you gets you caught': () => {
        expectEqual(contactResult({ x: 100, facing: RIGHT }, { x: 120, facing: LEFT }), 'caught');
        expectEqual(contactResult({ x: 120, facing: LEFT }, { x: 100, facing: RIGHT }), 'caught');
    },

    'bumping into someone back to back does nothing': () => {
        expectEqual(contactResult({ x: 100, facing: LEFT }, { x: 120, facing: RIGHT }), 'nothing');
        expectEqual(contactResult({ x: 120, facing: RIGHT }, { x: 100, facing: LEFT }), 'nothing');
    },

    'being in front of someone walking the same way does nothing': () => {
        expectEqual(contactResult({ x: 120, facing: RIGHT }, { x: 100, facing: RIGHT }), 'nothing');
        expectEqual(contactResult({ x: 100, facing: LEFT }, { x: 120, facing: LEFT }), 'nothing');
    },

    'a patrol turns around at each end': () => {
        expectEqual(patrolFacing(685, 250, 685, RIGHT), LEFT);
        expectEqual(patrolFacing(250, 250, 685, LEFT), RIGHT);
    },

    'a patrol keeps going between the ends': () => {
        expectEqual(patrolFacing(400, 250, 685, RIGHT), RIGHT);
        expectEqual(patrolFacing(400, 250, 685, LEFT), LEFT);
    },

    'you can jump from the ground and once more in the air': () => {
        expectEqual(canJump(true, 0), true);
        expectEqual(canJump(false, 1), true);
        expectEqual(canJump(false, 2), false);
    },

    'the jump off the ground is stronger than the one in the air': () =>
        expectEqual(jumpSpeed(true) > jumpSpeed(false), true),

    'you only get insulted from the third loss in a row': () => {
        expectEqual(deservesInsult(2), false);
        expectEqual(deservesInsult(3), true);
        expectEqual(deservesInsult(4), true);
    },

    'times are shown with hundredths, and minutes only when needed': () => {
        expectEqual(formatTime(0), '0.00');
        expectEqual(formatTime(9.5), '9.50');
        expectEqual(formatTime(65.2), '1:05.20');
        expectEqual(formatTime(59.999), '1:00.00');
    },

    'a time is the fastest if it beats the old one or is the first': () => {
        expectEqual(isFastest(12, null), true);
        expectEqual(isFastest(12, 13), true);
        expectEqual(isFastest(13, 13), false);
        expectEqual(isFastest(14, 13), false);
    },

    'someone sees what is in front of them but not behind': () => {
        expectEqual(canSee({ x: 100, y: 100, facing: RIGHT }, { x: 150, y: 100 }, 200, []), true);
        expectEqual(canSee({ x: 100, y: 100, facing: LEFT }, { x: 150, y: 100 }, 200, []), false);
        expectEqual(canSee({ x: 100, y: 100, facing: LEFT }, { x: 50, y: 100 }, 200, []), true);
    },

    'nobody sees past their range or far above their eyes': () => {
        expectEqual(canSee({ x: 100, y: 100, facing: RIGHT }, { x: 301, y: 100 }, 200, []), false);
        expectEqual(canSee({ x: 100, y: 100, facing: RIGHT }, { x: 150, y: 20 }, 200, []), false);
    },

    'walls block the view, unless they are behind the player': () => {
        const eyes = { x: 100, y: 100, facing: RIGHT };
        const wall = { left: 120, right: 130, top: 0, bottom: 200 };
        expectEqual(canSee(eyes, { x: 150, y: 100 }, 200, [wall]), false);
        expectEqual(canSee(eyes, { x: 115, y: 100 }, 200, [wall]), true);
    },

    'the drawn view stops at a wall': () => {
        const wall = { left: 150, right: 160, top: -500, bottom: 500 };
        const outline = viewOutline({ x: 100, y: 100, facing: RIGHT }, 200, [wall]);
        expectEqual(Math.round(Math.max(...outline.map((point) => point.x))), 150);
    },

    'being seen for long enough gets you spotted, but a glimpse does not': () => {
        expectEqual(nextAlert(0, true, ALERT_SECONDS / 2) < 1, true);
        expectEqual(nextAlert(0.5, true, ALERT_SECONDS), 1);
    },

    'people calm down once they cannot see you': () => {
        expectEqual(nextAlert(0.5, false, 0.1) < 0.5, true);
        expectEqual(nextAlert(0.1, false, 10), 0);
    },

    'sprinting tires you out and you must fully recover': () => {
        const worn = nextSprint({ used: 0, tired: false }, true, SPRINT_SECONDS);
        expectEqual(worn.tired, true);
        const resting = nextSprint(worn, true, 0.1);
        expectEqual(resting.tired, true);
        expectEqual(resting.used < worn.used, true);
        expectEqual(nextSprint(resting, false, SPRINT_SECONDS).tired, false);
    },

    'sprinting only uses energy while you sprint': () => {
        expectEqual(nextSprint({ used: 0, tired: false }, true, 0.5).used, 0.5);
        expectEqual(nextSprint({ used: 0, tired: false }, false, 0.5).used, 0);
    },
};

let failures = 0;
for (const [name, run] of Object.entries(tests)) {
    const line = document.createElement('li');
    try {
        run();
        line.textContent = 'PASS: ' + name;
    } catch (error) {
        failures++;
        line.textContent = 'FAIL: ' + name + ' (' + error.message + ')';
    }
    document.getElementById('results').append(line);
}
document.getElementById('summary').textContent =
    failures === 0 ? 'All ' + Object.keys(tests).length + ' tests passed' : failures + ' tests failed';
