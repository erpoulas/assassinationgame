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

    'being in front of someone walking the same way is a miss': () => {
        expectEqual(contactResult({ x: 120, facing: RIGHT }, { x: 100, facing: RIGHT }), 'miss');
        expectEqual(contactResult({ x: 100, facing: LEFT }, { x: 120, facing: LEFT }), 'miss');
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
