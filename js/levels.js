// Every level is plain data, so adding a level means adding to this list.
//
// platforms: x and y are the middle of the block. The platform picture is 500 x 64,
//            and scaleX / scaleY stretch it to the size we need.
//            They are invisible, so the level's picture has to be drawn to match them.
// targets:   look is a key in LOOKS (characters.js). They walk between left and right.
const LEVELS = [
    {
        picture: 'level1',
        playerStart: { x: 60, y: 0 },
        platforms: [
            // Building one, where the player starts
            { x: 0, y: 425, scaleX: 0.71, scaleY: 6.2 },

            // Building two: base, second floor, roof, left wall, right wall
            { x: 545, y: 410, scaleX: 1.23, scaleY: 0.3 },
            { x: 670, y: 291, scaleX: 0.3, scaleY: 0.3 },
            { x: 765, y: 185, scaleX: 0.35, scaleY: 0.43 },
            { x: 595, y: 239, scaleX: 0.059, scaleY: 1.97 },
            { x: 840, y: 292, scaleX: 0.05, scaleY: 3.6 },

            // Building three: base, two roof pieces with a gap to drop through, left wall, right wall
            { x: 1257, y: 565, scaleX: 0.76, scaleY: 0.3 },
            { x: 1150, y: 327, scaleX: 0.3, scaleY: 0.43 },
            { x: 1415, y: 327, scaleX: 0.2, scaleY: 0.43 },
            { x: 1058, y: 460, scaleX: 0.05, scaleY: 4.5 },
            { x: 1460, y: 460, scaleX: 0.05, scaleY: 4.5 },

            // Building four: base, two roof pieces, left wall, second floor
            { x: 1767, y: 575, scaleX: 0.65, scaleY: 0.3 },
            { x: 1690, y: 260, scaleX: 0.37, scaleY: 0.43 },
            { x: 1910, y: 260, scaleX: 0.1, scaleY: 0.43 },
            { x: 1610, y: 430, scaleX: 0.05, scaleY: 4.95 },
            { x: 1820, y: 448, scaleX: 0.45, scaleY: 0.4 },
        ],
        targets: [
            { look: 'police', y: 360, left: 250, right: 685, speed: 100 },
            { look: 'greenCivilian', y: 245, left: 640, right: 720, speed: 70 },
            { look: 'redCivilian', y: 517, left: 1085, right: 1425, speed: 100 },
            { look: 'greenCivilian', y: 527, left: 1770, right: 1890, speed: 70 },
            { look: 'police', y: 203, left: 1655, right: 1762, speed: 70 },
        ],
    },
];
