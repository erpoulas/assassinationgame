// Remembers the fastest time for each level in this browser, even after the page is closed.
// Some browsers block saving, for example in private windows. The game still works there,
// and the fastest time just lasts until the page is closed.
class BestTimes {
    constructor() {
        this.times = {}; // Level number -> seconds
    }

    // The fastest time in seconds, or null if there isn't one yet.
    get(levelNumber) {
        if (!(levelNumber in this.times)) {
            this.times[levelNumber] = this.load(levelNumber);
        }
        return this.times[levelNumber];
    }

    set(levelNumber, seconds) {
        this.times[levelNumber] = seconds;
        try {
            localStorage.setItem(this.key(levelNumber), seconds);
        } catch (error) {
            // Saving is blocked, so this.times is all we have
        }
    }

    load(levelNumber) {
        try {
            const saved = Number(localStorage.getItem(this.key(levelNumber)));
            return saved > 0 ? saved : null; // Nothing saved turns into 0
        } catch (error) {
            return null;
        }
    }

    key(levelNumber) {
        return 'assassinationgame-best-time-' + levelNumber;
    }
}
