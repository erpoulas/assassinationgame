// Turns the keyboard and the on-screen touch buttons into one set of controls,
// so the player doesn't need to know which one is being used.
class Controls {
    constructor(scene, onJump) {
        this.arrows = scene.input.keyboard.createCursorKeys();
        this.letters = scene.input.keyboard.addKeys('A, D');
        this.arrows.space.on('down', onJump);

        this.touched = new Set(); // Names of the touch buttons being held right now
        for (const name of ['left', 'right', 'sprint']) {
            this.setUpHoldButton(name);
        }
        document.getElementById('touch_jump').onpointerdown = onJump;
    }

    // Using onpointerdown = ... replaces the old handler when the level restarts,
    // where addEventListener would keep stacking up new ones.
    setUpHoldButton(name) {
        const button = document.getElementById('touch_' + name);
        button.onpointerdown = () => this.touched.add(name);
        button.onpointerup = () => this.touched.delete(name);
        button.onpointercancel = button.onpointerup; // For example when a phone call interrupts
    }

    get left() {
        return this.arrows.left.isDown || this.letters.A.isDown || this.touched.has('left');
    }

    get right() {
        return this.arrows.right.isDown || this.letters.D.isDown || this.touched.has('right');
    }

    get sprint() {
        return this.arrows.shift.isDown || this.touched.has('sprint');
    }
}
