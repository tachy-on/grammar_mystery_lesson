/* -------------------------------------------------------------
   STERLING MANOR MYSTERY - GAME ENGINE & GRAMMAR CHECKER
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {

    /* =========================================================
       1. GAME SETTINGS & SOUND ENGINE (Web Audio API)
       ========================================================= */
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    // Force canvas dimensions to fit map exactly
    canvas.width = 800;
    canvas.height = 608;

    // Web Audio synthesizer for retro chimes and beeps
    const playSound = (type) => {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            const audioCtx = new AudioContextClass();

            if (type === 'text') {
                // Short typewriter clicky beep
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(150 + Math.random() * 50, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.05);
            } else if (type === 'interact') {
                // Double chime (low-high)
                const now = audioCtx.currentTime;
                [440, 554].forEach((freq, idx) => {
                    const osc = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
                    gain.gain.setValueAtTime(0.1, now + idx * 0.08);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.15);
                    osc.connect(gain);
                    gain.connect(audioCtx.destination);
                    osc.start(now + idx * 0.08);
                    osc.stop(now + idx * 0.08 + 0.2);
                });
            } else if (type === 'success') {
                // Success arpeggio
                const now = audioCtx.currentTime;
                const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
                notes.forEach((freq, idx) => {
                    const osc = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.06);
                    gain.gain.setValueAtTime(0.15, now + idx * 0.06);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.2);
                    osc.connect(gain);
                    gain.connect(audioCtx.destination);
                    osc.start(now + idx * 0.06);
                    osc.stop(now + idx * 0.06 + 0.25);
                });
            } else if (type === 'error') {
                // Low buzzer sound
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(110, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
                gain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.3);
            } else if (type === 'victory') {
                // Major chords victory fanfare
                const now = audioCtx.currentTime;
                const fan = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
                fan.forEach((freq, idx) => {
                    const osc = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
                    gain.gain.setValueAtTime(0.15, now + idx * 0.08);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.4);
                    osc.connect(gain);
                    gain.connect(audioCtx.destination);
                    osc.start(now + idx * 0.08);
                    osc.stop(now + idx * 0.08 + 0.5);
                });
            }
        } catch (e) {
            console.warn("Sound engine blocked by browser policy:", e);
        }
    };


    /* =========================================================
       2. PROCEDURAL PIXEL-ART GENERATOR
       ========================================================= */
    const sprites = {};
    const colorMap = {
        '.': 'transparent',
        'k': '#000000', // black
        'w': '#ffffff', // white
        'g': '#64748b', // slate gray
        'b': '#b45309', // brown
        'd': '#78350f', // dark brown
        's': '#ffedd5', // skin tone skin-200
        'r': '#ef4444', // red
        'p': '#c084fc', // purple
        'y': '#facc15', // yellow
        'o': '#f97316', // orange
        'l': '#22c55e', // light green
        'h': '#15803d', // dark green
        'v': '#8b5cf6', // violet
        'f': '#fbbf24', // gold
        'm': '#94a3b8', // light metallic gray
        'c': '#38bdf8', // sky blue
        'x': '#059669', // emerald green (key)
    };

    const makeSprite = (grid16) => {
        const offscreen = document.createElement('canvas');
        offscreen.width = 32;
        offscreen.height = 32;
        const offCtx = offscreen.getContext('2d');
        offCtx.imageSmoothingEnabled = false;

        for (let y = 0; y < 16; y++) {
            for (let x = 0; x < 16; x++) {
                const char = grid16[y][x];
                const color = colorMap[char] || 'transparent';
                if (color !== 'transparent') {
                    offCtx.fillStyle = color;
                    offCtx.fillRect(x * 2, y * 2, 2, 2);
                }
            }
        }
        return offscreen;
    };

    const initSprites = () => {
        // Tiles
        sprites.woodFloor = makeSprite([
            "bbbbbbbbbbbbbbbd",
            "b..............d",
            "b..............d",
            "b..............d",
            "bbbbbbbbbbbbbbbd",
            "b..............d",
            "b..............d",
            "b..............d",
            "bbbbbbbbbbbbbbbd",
            "b..............d",
            "b..............d",
            "b..............d",
            "bbbbbbbbbbbbbbbd",
            "b..............d",
            "b..............d",
            "dddddddddddddddd"
        ]);

        sprites.brickWall = makeSprite([
            "gggggggggggggggg",
            "gkkkkkgkkkkkgkkk",
            "g.....g.....g...",
            "g.....g.....g...",
            "gggggggggggggggg",
            "kkkgkkkkkgkkkkkg",
            "...g.....g.....g",
            "...g.....g.....g",
            "gggggggggggggggg",
            "gkkkkkgkkkkkgkkk",
            "g.....g.....g...",
            "g.....g.....g...",
            "gggggggggggggggg",
            "kkkgkkkkkgkkkkkg",
            "...g.....g.....g",
            "kkkkkkkkkkkkkkkk"
        ]);

        sprites.grass = makeSprite([
            "hhhhhhhhhhhhhhhh",
            "h..l.h..l..h..l.",
            "h.lll.h.lll.h.ll",
            "hhhhh.hhhhh.hhhh",
            "h..l.h..l..h..l.",
            "h.lll.h.lll.h.ll",
            "hhhhh.hhhhh.hhhh",
            "h..l.h..l..h..l.",
            "h.lll.h.lll.h.ll",
            "hhhhh.hhhhh.hhhh",
            "h..l.h..l..h..l.",
            "h.lll.h.lll.h.ll",
            "hhhhh.hhhhh.hhhh",
            "h..l.h..l..h..l.",
            "h.lll.h.lll.h.ll",
            "hhhhhhhhhhhhhhhh"
        ]);

        sprites.path = makeSprite([
            "mmmmmmmmmmmmmmmm",
            "mkkkkkmkkkkkmkkk",
            "m.ggg.m.ggg.m.gg",
            "m.ggg.m.ggg.m.gg",
            "mmmmmmmmmmmmmmmm",
            "kkkkmkkkkkmkkkkm",
            "ggg.m.ggg.m.ggg.",
            "ggg.m.ggg.m.ggg.",
            "mmmmmmmmmmmmmmmm",
            "mkkkkkmkkkkkmkkk",
            "m.ggg.m.ggg.m.gg",
            "m.ggg.m.ggg.m.gg",
            "mmmmmmmmmmmmmmmm",
            "kkkkmkkkkkmkkkkm",
            "ggg.m.ggg.m.ggg.",
            "mmmmmmmmmmmmmmmm"
        ]);

        sprites.bush = makeSprite([
            "....hhhhhhh.....",
            "..hhhhhhhhhhh...",
            ".hhhhhhhhhhhhh..",
            "hhhhhhhhhhhhhhh.",
            "hhhhhllhhhhllhh.",
            "hhhhllllhhllllh.",
            "hhhllllllllllllh",
            "hhhllllllllllllh",
            "hhhllllllllllllh",
            "hhhhllllhhllllh.",
            "hhhhhllhhhhllhh.",
            "hhhhhhhhhhhhhhh.",
            ".hhhhhhhhhhhhh..",
            "..hhhhhhhhhhh...",
            "....hhhhhhh.....",
            "................"
        ]);

        sprites.bookshelf = makeSprite([
            "dddddddddddddddd",
            "d.r.p.y.m.c.w..d",
            "d.r.p.y.m.c.w..d",
            "dddddddddddddddd",
            "d.y.c.r.p.w.m..d",
            "d.y.c.r.p.w.m..d",
            "dddddddddddddddd",
            "d.p.r.w.c.y.m..d",
            "d.p.r.w.c.y.m..d",
            "dddddddddddddddd",
            "d.w.c.m.p.r.y..d",
            "d.w.c.m.p.r.y..d",
            "dddddddddddddddd",
            "d..............d",
            "d..............d",
            "dddddddddddddddd"
        ]);

        sprites.table = makeSprite([
            "................",
            "................",
            "..dddddddddddd..",
            ".dbbbbbbbbbbbd.",
            ".dbbbbbbbbbbbd.",
            ".dddddddddddd..",
            "..d........d....",
            "..d........d....",
            "..d........d....",
            "..d........d....",
            "..d........d....",
            "..d........d....",
            "................",
            "................",
            "................",
            "................"
        ]);

        sprites.safe = makeSprite([
            "kkkkkkkkkkkkkkkk",
            "kmmmmmmmmmmmmmmk",
            "km............mk",
            "km.mmmmmmmmm..mk",
            "km.m.......m..mk",
            "km.m..mmm..m..mk",
            "km.m.mkmkm.m..mk",
            "km.m.mkkkm.m..mk",
            "km.m.mkmkm.m..mk",
            "km.m..mmm..m..mk",
            "km.m.......m..mk",
            "km.mmmmmmmmm..mk",
            "km............mk",
            "kmmmmmmmmmmmmmmk",
            "kkkkkkkkkkkkkkkk",
            "................"
        ]);

        sprites.typewriter = makeSprite([
            "................",
            ".....wwwwww.....",
            ".....wkkkkw.....",
            ".....wkkkkw.....",
            "....kkkkkkkk....",
            "...kmmmmmmmmk...",
            "..kmmmmmmmmmmk..",
            "..kmmmmmmmmmmk..",
            "..kkkkkkkkkkkk..",
            "...kkkkkkkkkk...",
            "....kk....kk....",
            "................",
            "................",
            "................",
            "................",
            "................"
        ]);

        sprites.greenhouseWall = makeSprite([
            "cccccccccccccccc",
            "cwwwwwcwwwwwcwww",
            "c.....c.....c...",
            "c.....c.....c...",
            "cccccccccccccccc",
            "wwwcwwwwwcwwwwwc",
            "...c.....c.....c",
            "...c.....c.....c",
            "cccccccccccccccc",
            "cwwwwwcwwwwwcwww",
            "c.....c.....c...",
            "c.....c.....c...",
            "cccccccccccccccc",
            "wwwcwwwwwcwwwwwc",
            "...c.....c.....c",
            "cccccccccccccccc"
        ]);

        sprites.pond = makeSprite([
            "................",
            "...cccccccccc...",
            "..cccccccccccc..",
            ".cccccccccccccc.",
            "cccccccccccccccc",
            "cccccccccccccccc",
            "cccccccccccccccc",
            "cccccccccccccccc",
            "cccccccccccccccc",
            "cccccccccccccccc",
            ".cccccccccccccc.",
            "..cccccccccccc..",
            "...cccccccccc...",
            "................",
            "................",
            "................"
        ]);

        // CHARACTERS (Facing Down Default)
        // Detective (Player)
        sprites.detective = makeSprite([
            "....kkkkkkkk....",
            "...kbbbbbbbbk...",
            "..kbbbbbbbbbbk..",
            ".kbbbbbbbbbbbbk.",
            "kkkkkkkkkkkkkkkk",
            "....ksskssk.....",
            "....kskkksk.....",
            "....ksssssks....",
            "....kbbbbbbkmm..", // Magnifying glass in hand
            "...kbbbbbbbbkm..",
            "..kbbbbbbbbbbk..",
            "..kbkbbkbkbbkb..",
            "..kdk.kdk.kdk...",
            "...k..k.k..k....",
            "....kk..kk......",
            "................"
        ]);

        // Butler (Croft)
        sprites.butler = makeSprite([
            ".....kkkkk......",
            "....ksssssk.....",
            "....ksskkssk....",
            "....ksssssk.....",
            ".....ksssk......",
            "....kkkkkkk.....",
            "...kwwkkkwwk....",
            "..kkwwkkkwwkk...",
            "..kkwkkkkkwkk...",
            "..kkwkkkkkwkk...",
            "..kkwwkkkwwkk...",
            "...kkkkkkkkk....",
            "....kk...kk.....",
            "....kk...kk.....",
            "....kk...kk.....",
            "....kk...kk....."
        ]);

        // Cook (Pierre)
        sprites.cook = makeSprite([
            "....wwwww.......",
            "....wwwww.......",
            "....wwwww.......",
            "....wwwww.......",
            "....ksssssk.....",
            "....kskkksk.....",
            "....ksssssk.....",
            "....krrkrrk.....", // Red necktie
            "....wwwwwkk.....", // Apron
            "...wwwwwwwk.....",
            "...wwwwwwwk.....",
            "...w.w.w.wk.....",
            "...w.w.w.wk.....",
            "....kk...kk.....",
            "....kk...kk.....",
            "....kk...kk....."
        ]);

        // Governess (Miss Higgins)
        sprites.governess = makeSprite([
            ".....dddd.......",
            "....dssssd......",
            "....dskksd......", // Bun & Hair
            "....dskksd......",
            "....dssssd......",
            ".....kssk.......",
            "....vvvvvvv.....", // Purple dress
            "...vvvvvvvvv....",
            "..vvvvvvvvvvv...",
            "..vvvvvvvvvvv...",
            "..vvvvvvvvvvv...",
            "..vvv.vvv.vvv...",
            "...vv...vv......",
            "....k...k.......",
            "....k...k.......",
            "....kk..kk......"
        ]);

        // Gardener (Arthur Fletcher)
        sprites.gardener = makeSprite([
            "....yyyyyyy.....", // Straw hat
            "...yyyyyyyyy....",
            "....ksssssk.....",
            "....kskkksk.....",
            "....ksssssk.....",
            ".....ksssk......",
            "....hhhhhhh.....", // Green overalls
            "...hhhhhhhhh....",
            "..h.h.h.h.h.h...",
            "..hhhhhhhhhhh...",
            "..hhhhhhhhhhh...",
            "..hhh.hhh.hhh...",
            "...hh...hh......",
            "....k...k.......",
            "....k...k.......",
            "....kk..kk......"
        ]);

        // Guest (Lady Beatrice)
        sprites.guest = makeSprite([
            ".....fffff......", // Gold crown/tiara
            "....ksssssk.....",
            "....kspkpsk.....", // Purple hair
            "....ksssssk.....",
            ".....ksssk......",
            "....ppppppp.....", // Purple dress
            "...ppppppppp....",
            "..ppppppppppp...",
            "..ppppfyfpppp...", // Jewel necklace
            "..ppppppppppp...",
            "..ppppppppppp...",
            "..ppp.ppp.ppp...",
            "...pp...pp......",
            "....k...k.......",
            "....k...k.......",
            "....kk..kk......"
        ]);
    };


    /* =========================================================
       3. MAP LAYOUT & DATA
       ========================================================= */
    const MAP_COLS = 25;
    const MAP_ROWS = 19;
    const TILE_SIZE = 32;

    // 0: wood, 1: wall, 3: grass, 4: path, 5: bush, 6: shelf, 7: fireplace, 8: counter, 9: table, 10: greenhouseWall, 11: pond
    const mapLayout = [
        [1,1,1,1,1,1,1,1,1,1, 1,1,1,1,1, 1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 1,0,0,0,0,0,0,0,0,1],
        [1,1,1,1,0,1,1,1,1,1, 1,0,0,0,1, 1,1,1,1,0,1,1,1,1,1], // study & library doors
        [1,1,1,1,0,1,1,1,1,1, 1,0,0,0,1, 1,1,1,1,0,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 1,0,0,0,0,0,0,0,0,1], // dining room & drawing room
        [1,0,0,0,0,0,0,0,0,0, 0,0,0,0,0, 0,0,0,0,0,0,0,0,0,1], // doors open to hallway
        [1,0,0,0,0,0,0,0,0,0, 0,0,0,0,0, 0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 1,0,0,0,0,0,0,0,0,1],
        [1,1,1,1,0,1,1,1,1,1, 1,0,0,0,1, 1,1,1,1,0,1,1,1,1,1], // opened doors separating Dining Hall/Kitchen and Drawing Room/Garden
        [1,1,1,1,0,1,1,1,1,1, 1,0,0,0,1, 1,1,1,1,0,1,1,1,1,1], // kitchen & greenhouse/garden doors
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 3,3,3,3,3,3,3,3,3,3], // kitchen & garden
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 3,3,3,3,3,3,3,3,3,3],
        [1,0,0,0,0,0,0,0,0,1, 1,0,0,0,1, 3,3,3,3,3,3,3,3,3,3],
        [1,1,1,1,1,1,1,1,1,1, 1,1,1,1,1, 3,3,3,3,3,3,3,3,3,3]
    ];

    // Static Room Furniture Map (Overlay elements drawn on top)
    const structures = [
        // Study
        { tile: 'safe', col: 1, row: 1 },
        { tile: 'table', col: 3, row: 2 },
        { tile: 'typewriter', col: 7, row: 1 },
        { tile: 'bookshelf', col: 8, row: 1 },
        // Library
        { tile: 'fireplace', col: 20, row: 1 },
        { tile: 'bookshelf', col: 16, row: 1 },
        { tile: 'bookshelf', col: 17, row: 1 },
        { tile: 'bookshelf', col: 22, row: 1 },
        { tile: 'bookshelf', col: 23, row: 1 },
        { tile: 'table', col: 19, row: 3 },
        // Dining Hall
        { tile: 'table', col: 4, row: 10 },
        // Kitchen
        { tile: 'table', col: 4, row: 16 },
        // Drawing Room
        { tile: 'table', col: 19, row: 10 },
        // Greenhouse/Garden
        { tile: 'greenhouseWall', col: 17, row: 15 },
        { tile: 'greenhouseWall', col: 18, row: 15 },
        { tile: 'greenhouseWall', col: 20, row: 15 },
        { tile: 'greenhouseWall', col: 21, row: 15 },
        { tile: 'pond', col: 21, row: 17 }
    ];

    const isSolidTile = (col, row) => {
        // Bounds checking
        if (col < 0 || col >= MAP_COLS || row < 0 || row >= MAP_ROWS) return true;

        // Base layout check (1 represents solid stone wall)
        if (mapLayout[row][col] === 1) return true;

        // Furniture checks
        for (let struct of structures) {
            if (struct.col === col && struct.row === row) {
                // Exceptions (some items are not solid or walk-under, but let's make all of these block movement)
                return true;
            }
        }
        return false;
    };


    /* =========================================================
       4. GAME STATE, CHARACTERS, & EVIDENCE LIST
       ========================================================= */
    let gameState = 'title'; // 'title', 'play', 'dialogue', 'notebook', 'deduction', 'victory', 'defeat'

    const player = {
        x: 12 * TILE_SIZE,
        y: 10 * TILE_SIZE,
        width: 24,
        height: 24,
        speed: 2, // Reduced speed from 3 to 2 to improve control and make navigation easier
        dir: 'down'
    };

    const suspects = [
        {
            id: 'butler',
            name: 'Alistair Croft',
            role: 'The Butler',
            avatar: '🕰️',
            col: 2,
            row: 9,
            dialogue: [
                "Ah, Detective Sterling. Thank goodness you've arrived to investigate this disaster.",
                "The Master was in his study all evening. Before the alarm rang, I had served him his tea at 8:40 PM.",
                "I was polishing the silver in the dining room from 7:30 PM until the alarm. I heard nothing suspicious.",
                "Have you logged this in your notebook yet? Please write it down exactly."
            ],
            prompts: {
                clue1: "butler / serve / master's tea (completed action)",
                clue2: "butler / polish / silver tea set (continuous action)"
            },
            completed: false
        },
        {
            id: 'cook',
            name: 'Chef Pierre Dubois',
            role: 'The Cook',
            avatar: '🧑‍🍳',
            col: 2,
            row: 16,
            dialogue: [
                "Bonjour, Detective. What a terrible crime! I am devastated.",
                "I was in the kitchen all night. I had been preparing ingredients for tomorrow's breakfast since 8:00 PM.",
                "The only time I stepped out was when I had taken out the trash bins around 8:30 PM.",
                "I saw Alistair in the dining hall when I passed by, polishing the silver."
            ],
            prompts: {
                clue1: "cook / take / trash bins (completed action)",
                clue2: "cook / prepare / ingredients (continuous action)"
            },
            completed: false
        },
        {
            id: 'governess',
            name: 'Miss Higgins',
            role: 'The Governess',
            avatar: '👩‍🏫',
            col: 21,
            row: 4,
            dialogue: [
                "Oh, Detective Sterling! I'm completely in shock.",
                "I was putting the children to bed in the east wing. I had put the children to bed at 8:15 PM.",
                "Immediately after, I noticed my brass key was missing! I had been searching for that brass key everywhere.",
                "It's the key to the Greenhouse. I always keep it on my desk here in the library, but it vanished!"
            ],
            prompts: {
                clue1: "governess / put / children to bed (completed action)",
                clue2: "governess / search / brass key (continuous action)"
            },
            completed: false
        },
        {
            id: 'gardener',
            name: 'Arthur Fletcher',
            role: 'The Gardener',
            avatar: '🌿',
            col: 16,
            row: 17,
            dialogue: [
                "Evening, Detective. I've been working outdoors in the mud all evening.",
                "I am certain the Greenhouse was secure. I had secured the greenhouse doors at 8:00 PM.",
                "I had been digging in the rosebeds near the study window from 7:00 PM until the 9:00 PM alarm.",
                "Wait... around 8:45 PM, I did hear quick footsteps in the mud near the window. I thought it was a deer, but now..."
            ],
            prompts: {
                clue1: "gardener / secure / greenhouse doors (completed action)",
                clue2: "gardener / dig / rosebeds (continuous action)"
            },
            completed: false
        },
        {
            id: 'guest',
            name: 'Lady Beatrice',
            role: 'The Guest',
            avatar: '💎',
            col: 21,
            row: 9,
            dialogue: [
                "My dear Detective, this is simply scandalous! Stolen diamonds, poisoned tea... in a house like this!",
                "I was in the drawing room all evening. I had been drinking champagne and chatting with the other guests.",
                "I only left briefly at 8:20 PM. I had retrieved my diamond necklace from my bedroom vault to wear it.",
                "I never went outside. It was far too cold and damp!"
            ],
            prompts: {
                clue1: "guest / retrieve / diamond necklace (completed action)",
                clue2: "guest / run / muddy grounds (continuous action)"
            },
            completed: false,
            secretRevealed: false // Set to true when player inspects muddy footprints first
        }
    ];

    const investigatePoints = [
        {
            id: 'safe',
            name: 'The Safe',
            col: 1,
            row: 1,
            dialogue: [
                "You inspect the heavy safe in the corner of the study.",
                "It is wide open and completely empty. The Sterling Diamond is gone.",
                "The lock shows no signs of forced entry. It had been opened with the correct combination."
            ],
            interacted: false
        },
        {
            id: 'tea',
            name: 'Steaming Tea',
            col: 3,
            row: 2,
            dialogue: [
                "A half-empty cup of chamomile tea sits on the desk, still steaming.",
                "You inspect the liquid. A faint metallic smell... Foxglove poison!",
                "Someone had poisoned Lord Sterling's tea shortly before the alarm went off."
            ],
            interacted: false
        },
        {
            id: 'typewriter',
            name: 'Warm Typewriter',
            col: 7,
            row: 1,
            dialogue: [
                "You touch the typewriter keys. They are still warm.",
                "The paper inside contains a draft letter from Lord Sterling to his lawyer...",
                "It details Lady Beatrice's severe bankruptcy and demand for immediate debt collection."
            ],
            interacted: false
        },
        {
            id: 'fireplace',
            name: 'Library Fireplace',
            col: 20,
            row: 1,
            dialogue: [
                "You search the ashes in the library fireplace.",
                "A letter has been recently burned. You manage to read a scrap: '...Beatrice, pay your debts or...' ",
                "Someone had been burning incriminating documents just before the alarm went off."
            ],
            interacted: false
        },
        {
            id: 'footprints',
            name: 'Muddy Footprints',
            col: 6,
            row: 4,
            dialogue: [
                "You examine the floor near the study window.",
                "There are distinct, wet muddy footprints leading from the window to the safe.",
                "Someone had been running in the mud outside and climbed in through this window.",
                "Wait, this links to the gardener's alibi, and... you should check Lady Beatrice's shoes!"
            ],
            interacted: false
        }
    ];

    // Track the active suspect selected in the Notebook
    let activeSuspectIdx = 0;

    // Track written evidence sentences. 
    // Key format: `suspectId_clue1` or `suspectId_clue2`. Value: string (the verified sentence)
    const verifiedEvidence = {};


    /* =========================================================
       5. GRAMMAR CORRECTION ENGINE
       ========================================================= */
    const grammarSolutions = {
        butler_clue1: {
            prompt: "The butler served the master's tea",
            verbRegex: /\bhad\s+served\b/i,
            nouns: ['butler', 'tea'],
            sample: "The butler had served the master his tea.",
            hints: {
                presentPerfect: "You used Present Perfect ('has served'). Use Past Perfect Simple ('had served') because it happened before 9:00 PM.",
                simplePast: "You used Simple Past ('served'). We need Past Perfect ('had served') to establish it happened before our past reference time.",
                wrongAspect: "You used the Progressive aspect ('had been serving'). Serving tea is a completed event, so use Past Perfect Simple ('had served')."
            }
        },
        butler_clue2: {
            prompt: "The butler polished the silver tea set",
            verbRegex: /\bhad\s+been\s+polishing\b/i,
            nouns: ['butler', 'silver'],
            sample: "The butler had been polishing the silver tea set.",
            hints: {
                presentPerfect: "You used Present Perfect Progressive ('has been polishing'). Use Past Perfect Progressive ('had been polishing').",
                simplePast: "You used Past Progressive ('was polishing'). Use Past Perfect Progressive ('had been polishing') to show continuous duration before 9:00 PM.",
                wrongAspect: "You used Simple aspect ('had polished'). Polishing silver was an ongoing activity, so use Past Perfect Progressive ('had been polishing')."
            }
        },
        cook_clue1: {
            prompt: "The cook took out the trash bins",
            verbRegex: /\bhad\s+taken\b/i,
            nouns: ['cook', 'trash'],
            sample: "The cook had taken out the trash bins.",
            hints: {
                presentPerfect: "You used 'has taken'. Use Past Perfect ('had taken').",
                simplePast: "You used 'took'. Use Past Perfect ('had taken').",
                wrongAspect: "You used 'had been taking'. Taking out trash is a completed event, so use Past Perfect Simple ('had taken')."
            }
        },
        cook_clue2: {
            prompt: "The cook prepared ingredients",
            verbRegex: /\bhad\s+been\s+preparing\b/i,
            nouns: ['cook', 'ingredients'],
            sample: "The cook had been preparing ingredients in the kitchen.",
            hints: {
                presentPerfect: "You used 'has been preparing'. Use 'had been preparing'.",
                simplePast: "You used 'was preparing' or 'prepared'. Use 'had been preparing'.",
                wrongAspect: "You used 'had prepared'. Cooking/preparing ingredients was an ongoing activity, so use Past Perfect Progressive ('had been preparing')."
            }
        },
        governess_clue1: {
            prompt: "The governess put the children to bed",
            verbRegex: /\bhad\s+put\b/i,
            nouns: ['governess', 'children'],
            sample: "The governess had put the children to bed.",
            hints: {
                presentPerfect: "You used 'has put'. Use 'had put'.",
                simplePast: "You used 'put'. Use 'had put'. (Note: the past participle of 'put' is 'put').",
                wrongAspect: "Putting children to bed is a completed result, so use Past Perfect Simple ('had put') rather than progressive ('had been putting')."
            }
        },
        governess_clue2: {
            prompt: "The governess searched for the brass key",
            verbRegex: /\bhad\s+been\s+searching\b/i,
            nouns: ['governess', 'key'],
            sample: "The governess had been searching for a brass key.",
            hints: {
                presentPerfect: "You used 'has been searching'. Use 'had been searching'.",
                simplePast: "You used 'was searching'. Use 'had been searching' to show duration leading up to 9:00 PM.",
                wrongAspect: "Searching was a continuous struggle, so use Past Perfect Progressive ('had been searching') rather than 'had searched'."
            }
        },
        gardener_clue1: {
            prompt: "The gardener secured the greenhouse doors",
            verbRegex: /\bhad\s+secured\b/i,
            nouns: ['gardener', 'greenhouse'],
            sample: "The gardener had secured the greenhouse doors.",
            hints: {
                presentPerfect: "You used 'has secured'. Use 'had secured'.",
                simplePast: "You used 'secured'. Use 'had secured'.",
                wrongAspect: "Securing the doors is a finished, single action. Use Past Perfect Simple ('had secured') rather than progressive ('had been securing')."
            }
        },
        gardener_clue2: {
            prompt: "The gardener dug in the rosebeds",
            verbRegex: /\bhad\s+been\s+digging\b/i,
            nouns: ['gardener', 'rosebeds'],
            sample: "The gardener had been digging in the rosebeds.",
            hints: {
                presentPerfect: "You used 'has been digging'. Use 'had been digging'.",
                simplePast: "You used 'was digging'. Use 'had been digging'.",
                wrongAspect: "Digging is an ongoing continuous action that left muddy traces, so use Past Perfect Progressive ('had been digging')."
            }
        },
        guest_clue1: {
            prompt: "The guest retrieved her diamond necklace",
            verbRegex: /\bhad\s+retrieved\b/i,
            nouns: ['guest', 'necklace'],
            sample: "The guest had retrieved her diamond necklace.",
            hints: {
                presentPerfect: "You used 'has retrieved'. Use 'had retrieved'.",
                simplePast: "You used 'retrieved'. Use 'had retrieved'.",
                wrongAspect: "Retrieving a necklace is a completed single event, so use Past Perfect Simple ('had retrieved') rather than progressive."
            }
        },
        guest_clue2: {
            prompt: "The guest ran through the muddy grounds",
            verbRegex: /\bhad\s+been\s+running\b/i,
            nouns: ['guest', 'running', 'muddy'],
            sample: "The guest had been running through the muddy grounds.",
            hints: {
                presentPerfect: "You used 'has been running'. Use 'had been running'.",
                simplePast: "You used 'was running' or 'ran'. Use 'had been running' to describe the continuous activity that mud-splattered her shoes.",
                wrongAspect: "Running was an ongoing action that caused the mud stains. Use Past Perfect Progressive ('had been running') rather than 'had run'."
            }
        }
    };

    const validateSentence = (key, text) => {
        const rules = grammarSolutions[key];
        const normalized = text.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");

        // 1. Check basic length / empty
        if (!normalized) {
            return { valid: false, msg: "Write something before submitting." };
        }

        // 2. Check for keywords/nouns to make sure they are writing the actual sentence
        const missingNouns = [];
        rules.nouns.forEach(noun => {
            // Support Lady Beatrice instead of guest
            if (noun === 'guest' && (normalized.includes('beatrice') || normalized.includes('lady'))) {
                return;
            }
            if (noun === 'running' && normalized.includes('run')) {
                return;
            }
            if (!normalized.includes(noun)) {
                missingNouns.push(noun);
            }
        });

        if (missingNouns.length > 0) {
            return {
                valid: false,
                msg: `Ensure your sentence describes the subject and action: must mention '${rules.nouns.join("' and '")}'.`
            };
        }

        // 3. Grammar aspect checks
        const textWords = normalized.split(/\s+/);
        
        // Present Perfect check: has + V3 or has been + V-ing
        const hasPresentPerfect = normalized.includes("has");
        if (hasPresentPerfect) {
            return { valid: false, msg: rules.hints.presentPerfect };
        }

        // Simple Past check: no 'had'
        const hasHad = normalized.includes("had");
        if (!hasHad) {
            return { valid: false, msg: rules.hints.simplePast };
        }

        // Check if the verb phrase itself is correct
        const matchVerb = rules.verbRegex.test(normalized);
        if (!matchVerb) {
            // Check if aspect is incorrect
            if (key.endsWith('clue1')) { // Simple expected
                // Did they write "had been [verb-ing]"?
                if (normalized.includes("been") && (normalized.includes("ing") || normalized.includes("serving") || normalized.includes("taking") || normalized.includes("putting") || normalized.includes("securing") || normalized.includes("retrieving"))) {
                    return { valid: false, msg: rules.hints.wrongAspect };
                }
            } else { // Progressive expected
                // Did they write "had [V3]" without been?
                if (!normalized.includes("been")) {
                    return { valid: false, msg: rules.hints.wrongAspect };
                }
            }
            return { valid: false, msg: `Check your verb conjugation! Try something like: '${rules.sample}'` };
        }

        // Success!
        return { valid: true };
    };


    /* =========================================================
       6. DIALOGUE SYSTEM TYPEWRITER & KEY INPUTS
       ========================================================= */
    let activeDialogue = null;
    let dialogueIndex = 0;
    let dialogueCallback = null;
    let typewriterInterval = null;
    let typewriterText = "";
    let isTypewriting = false;

    const startDialogue = (speaker, lines, callback = null) => {
        gameState = 'dialogue';
        activeDialogue = lines;
        dialogueIndex = 0;
        dialogueCallback = callback;

        document.getElementById('dialogue-speaker-name').textContent = speaker;
        document.getElementById('dialogue-overlay').classList.remove('hidden');
        showDialogueLine();
        playSound('interact');
    };

    const showDialogueLine = () => {
        if (typewriterInterval) clearInterval(typewriterInterval);
        isTypewriting = true;

        const line = activeDialogue[dialogueIndex];
        const bodyText = document.getElementById('dialogue-body-text');
        bodyText.textContent = "";
        let charIndex = 0;

        typewriterInterval = setInterval(() => {
            if (charIndex < line.length) {
                bodyText.textContent += line[charIndex];
                charIndex++;
                if (charIndex % 3 === 0) playSound('text'); // Beep every few characters
            } else {
                clearInterval(typewriterInterval);
                isTypewriting = false;
                document.getElementById('dialogue-indicator').classList.remove('hidden');
            }
        }, 15);
    };

    const advanceDialogue = () => {
        if (isTypewriting) {
            // Speed up / Skip typewriter
            clearInterval(typewriterInterval);
            document.getElementById('dialogue-body-text').textContent = activeDialogue[dialogueIndex];
            isTypewriting = false;
            document.getElementById('dialogue-indicator').classList.remove('hidden');
        } else {
            dialogueIndex++;
            document.getElementById('dialogue-indicator').classList.add('hidden');
            if (dialogueIndex < activeDialogue.length) {
                showDialogueLine();
            } else {
                // Dialogue complete
                document.getElementById('dialogue-overlay').classList.add('hidden');
                activeDialogue = null;
                gameState = 'play';
                if (dialogueCallback) dialogueCallback();
            }
        }
    };


    /* =========================================================
       7. KEYBOARD & INPUT HANDLERS
       ========================================================= */
    const keys = {};

    window.addEventListener('keydown', (e) => {
        // Prevent keyboard scrolling when playing
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && gameState === 'play') {
            e.preventDefault();
        }
        keys[e.code] = true;

        if (e.code === 'Space' || e.code === 'Enter') {
            if (gameState === 'dialogue') {
                advanceDialogue();
            } else if (gameState === 'play') {
                handleInteraction();
            }
        }

        if (e.code === 'KeyN' && gameState === 'play') {
            openNotebook();
        }

        if (e.code === 'KeyD' && gameState === 'play') {
            // Avoid conflict with D movement key
            if (!keys['KeyW'] && !keys['KeyS'] && !keys['KeyA']) {
                // only open deduction if player is standing still and they specifically hit 'D' 
                // but actually let's map Solve Case to 'Escape' or click only to avoid conflict with movement!
            }
        }
    });

    window.addEventListener('keyup', (e) => {
        keys[e.code] = false;
    });


    /* =========================================================
       8. MAP INTERACTIONS & HINTS
       ========================================================= */
    const getDistance = (x1, y1, x2, y2) => {
        return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
    };

    const checkInteractables = () => {
        let nearby = null;
        let pCenterX = player.x + player.width / 2;
        let pCenterY = player.y + player.height / 2;

        // Check Suspects
        for (let s of suspects) {
            let sCenterX = s.col * TILE_SIZE + TILE_SIZE / 2;
            let sCenterY = s.row * TILE_SIZE + TILE_SIZE / 2;
            if (getDistance(pCenterX, pCenterY, sCenterX, sCenterY) < 40) {
                nearby = { type: 'suspect', data: s };
                break;
            }
        }

        // Check Clues
        if (!nearby) {
            for (let c of investigatePoints) {
                let cCenterX = c.col * TILE_SIZE + TILE_SIZE / 2;
                let cCenterY = c.row * TILE_SIZE + TILE_SIZE / 2;
                if (getDistance(pCenterX, pCenterY, cCenterX, cCenterY) < 40) {
                    nearby = { type: 'clue', data: c };
                    break;
                }
            }
        }

        const prompt = document.getElementById('interaction-prompt');
        if (nearby && gameState === 'play') {
            prompt.classList.remove('hidden');
            // Position prompt relative to canvas coordinate
            let canvasRect = canvas.getBoundingClientRect();
            let screenX = (nearby.data.col * TILE_SIZE + TILE_SIZE/2) / canvas.width * canvasRect.width;
            let screenY = (nearby.data.row * TILE_SIZE) / canvas.height * canvasRect.height;
            prompt.style.left = `${canvasRect.left + window.scrollX + screenX}px`;
            prompt.style.top = `${canvasRect.top + window.scrollY + screenY - 10}px`;
            prompt.textContent = `Space: Examine ${nearby.data.name}`;
        } else {
            prompt.classList.add('hidden');
        }

        return nearby;
    };

    const handleInteraction = () => {
        const nearby = checkInteractables();
        if (!nearby) return;

        if (nearby.type === 'suspect') {
            const s = nearby.data;
            let lines = [...s.dialogue];

            // If Lady Beatrice and we haven't seen muddy footprints yet, she lies
            const footprintsSeen = investigatePoints.find(p => p.id === 'footprints').interacted;
            if (s.id === 'guest' && footprintsSeen && !s.secretRevealed) {
                s.secretRevealed = true;
                s.prompts.clue2 = "guest / run / muddy grounds (continuous action)";
                lines = [
                    "Wait, Detective! What are you looking at?",
                    "My shoes? Mud-splattered? Well, I...",
                    "Fine! I admit it! I did go out to the gardens.",
                    "I had been running through the muddy grounds because I thought I saw a prowler!",
                    "Please don't suspect me. But yes, I lied earlier. I had been running outside, not just drinking champagne."
                ];
            }

            startDialogue(s.name, lines, () => {
                s.completed = true;
                openNotebook(s.id);
            });
        } else if (nearby.type === 'clue') {
            const c = nearby.data;
            c.interacted = true;
            startDialogue(c.name, c.dialogue);
        }
    };


    /* =========================================================
       9. NOTEBOOK SCREEN SYSTEM
       ========================================================= */
    const openNotebook = (selectSuspectId = null) => {
        if (gameState !== 'play' && gameState !== 'dialogue') return;
        gameState = 'notebook';
        document.getElementById('notebook-screen').classList.remove('hidden');
        document.getElementById('gameplay-menu').classList.add('hidden');

        // Draw tabs
        renderNotebookTabs();

        // Select initial suspect
        let initialIdx = 0;
        if (selectSuspectId) {
            initialIdx = suspects.findIndex(s => s.id === selectSuspectId);
            if (initialIdx === -1) initialIdx = 0;
        }
        selectNotebookSuspect(initialIdx);
        playSound('interact');
    };

    const closeNotebook = () => {
        document.getElementById('notebook-screen').classList.add('hidden');
        document.getElementById('gameplay-menu').classList.remove('hidden');
        gameState = 'play';
        updateNotebookBadge();
    };

    const updateNotebookBadge = () => {
        let count = Object.keys(verifiedEvidence).length;
        document.getElementById('notebook-badge-count').textContent = `${count}/10`;
    };

    const renderNotebookTabs = () => {
        const container = document.getElementById('notebook-suspect-tabs');
        container.innerHTML = "";

        suspects.forEach((s, idx) => {
            const hasClue1 = verifiedEvidence[`${s.id}_clue1`] !== undefined;
            const hasClue2 = verifiedEvidence[`${s.id}_clue2`] !== undefined;
            const isDone = hasClue1 && hasClue2;

            const btn = document.createElement('button');
            btn.className = `suspect-tab-btn ${idx === activeSuspectIdx ? 'active' : ''}`;
            btn.innerHTML = `
                <span>${s.avatar} ${s.name.split(' ')[0]}</span>
                <span class="suspect-tab-status ${isDone ? 'status-check' : 'status-pending'}">
                    ${isDone ? '✓ Verified' : (hasClue1 || hasClue2 ? '✍ 1/2' : '✖ Empty')}
                </span>
            `;
            btn.addEventListener('click', () => {
                selectNotebookSuspect(idx);
            });
            container.appendChild(btn);
        });
    };

    const selectNotebookSuspect = (idx) => {
        activeSuspectIdx = idx;
        renderNotebookTabs();

        const s = suspects[idx];
        document.getElementById('active-profile-avatar').textContent = s.avatar;
        document.getElementById('active-profile-name').textContent = s.name;
        document.getElementById('active-profile-role').textContent = `${s.role} &bull; Suspect`;

        // Update clues prompts
        document.getElementById('clue1-prompt-words').textContent = s.prompts.clue1;
        document.getElementById('clue2-prompt-words').textContent = s.prompts.clue2;

        setupClueInput('clue1', `${s.id}_clue1`);
        setupClueInput('clue2', `${s.id}_clue2`);
    };

    const setupClueInput = (htmlId, evidenceKey) => {
        const textarea = document.getElementById(`textarea-${htmlId}`);
        const errorSpan = document.getElementById(`error-${htmlId}`);
        const successSpan = document.getElementById(`success-${htmlId}`);
        const checkBtn = document.getElementById(`btn-check-${htmlId}`);
        const container = document.getElementById(`group-${htmlId}`);

        errorSpan.style.display = 'none';
        successSpan.style.display = 'none';

        if (verifiedEvidence[evidenceKey]) {
            textarea.value = verifiedEvidence[evidenceKey];
            textarea.disabled = true;
            successSpan.style.display = 'block';
            checkBtn.style.display = 'none';
            container.classList.add('verified');
        } else {
            textarea.value = "";
            textarea.disabled = false;
            checkBtn.style.display = 'inline-block';
            container.classList.remove('verified');

            // Set up checker button action
            checkBtn.onclick = () => {
                const res = validateSentence(evidenceKey, textarea.value);
                if (res.valid) {
                    verifiedEvidence[evidenceKey] = textarea.value;
                    textarea.disabled = true;
                    successSpan.style.display = 'block';
                    errorSpan.style.display = 'none';
                    checkBtn.style.display = 'none';
                    container.classList.add('verified');
                    playSound('success');
                    renderNotebookTabs();
                    updateNotebookBadge();
                } else {
                    errorSpan.textContent = res.msg;
                    errorSpan.style.display = 'block';
                    playSound('error');
                }
            };
        }
    };


    /* =========================================================
       10. DEDUCTION SYSTEM (CORKBOARD)
       ========================================================= */
    const openDeduction = () => {
        if (gameState !== 'play') return;
        gameState = 'deduction';
        document.getElementById('deduction-screen').classList.remove('hidden');
        document.getElementById('gameplay-menu').classList.add('hidden');

        // Populate verified evidence corkboard
        const factsList = document.getElementById('corkboard-facts-list');
        factsList.innerHTML = "";

        const keys = Object.keys(verifiedEvidence);
        if (keys.length === 0) {
            factsList.innerHTML = `<p style="font-size: 13px; color: #6b7280; font-style: italic;">No clues verified in your notebook yet. Talk to suspects and write down their alibis in the Past Perfect tense!</p>`;
        } else {
            keys.forEach(k => {
                const item = document.createElement('div');
                item.className = "evidence-fact-item";
                item.textContent = verifiedEvidence[k];
                factsList.appendChild(item);
            });
        }
        playSound('interact');
    };

    const closeDeduction = () => {
        document.getElementById('deduction-screen').classList.add('hidden');
        document.getElementById('gameplay-menu').classList.remove('hidden');
        gameState = 'play';
    };

    const submitAccusation = () => {
        const killer = document.getElementById('select-killer').value;
        const motive = document.getElementById('select-motive').value;
        const evidence = document.getElementById('select-evidence').value;

        if (!killer || !motive || !evidence) {
            alert("Please complete all sections of your accusation!");
            return;
        }

        // Check if all 10 notebook clues have been verified.
        const verifiedCount = Object.keys(verifiedEvidence).length;
        if (verifiedCount < 10) {
            alert(`You have only verified ${verifiedCount}/10 alibi records in your notebook. You need a complete set of facts to make a solid accusation!`);
            return;
        }

        document.getElementById('deduction-screen').classList.add('hidden');
        document.getElementById('end-screen').classList.remove('hidden');

        const endTitle = document.getElementById('end-screen-title');
        const endMsg = document.getElementById('end-screen-message');

        if (killer === 'guest' && motive === 'bankruptcy' && evidence === 'mud-key') {
            gameState = 'victory';
            endTitle.textContent = "CASE SOLVED! VICTORY!";
            endTitle.className = "end-title victory";
            endMsg.innerHTML = `
                <p><strong>Brilliant deduction, Detective Sterling!</strong></p>
                <br>
                <p>You cornered <strong>Lady Beatrice</strong>. Under pressure, she confessed to everything. Having gone completely bankrupt, she stole the Greenhouse brass key from the Governess's library desk. She entered the Greenhouse to pick toxic Foxglove, slipped it into the master's teapot before Alistair served it, and then climbed into the study window (leaving muddy footprints on the carpet) to empty the safe.</p>
                <br>
                <p>She then burned her bankrupt letter of debts in the Library fireplace, but the floating ash gave her away. The key evidence was her mud-splattered shoes and the stolen key found in her coat!</p>
                <br>
                <p>Your notebook logs were grammatically perfect. Excellent job using the <strong>Past Perfect Simple</strong> and <strong>Progressive</strong> to establish the timelines!</p>
            `;
            playSound('victory');
        } else {
            gameState = 'defeat';
            endTitle.textContent = "CASE DISMISSED... DEFEAT";
            endTitle.className = "end-title defeat";
            endMsg.innerHTML = `
                <p><strong>Your accusation failed to hold up in court, Detective!</strong></p>
                <br>
                <p>The suspect had a solid alibi, or your motive/evidence did not connect. The judge threw the case out due to insufficient proof.</p>
                <br>
                <p>Review the alibi details in your Notebook and check the crime scene clues again. Look closely for contradictions!</p>
            `;
            playSound('error');
        }
    };


    /* =========================================================
       11. ENGINE LOOP & PHYSIC COLLISION
       ========================================================= */
    const updatePhysics = () => {
        if (gameState !== 'play') return;

        let dx = 0;
        let dy = 0;

        if (keys['ArrowUp'] || keys['KeyW']) {
            dy = -player.speed;
            player.dir = 'up';
        } else if (keys['ArrowDown'] || keys['KeyS']) {
            dy = player.speed;
            player.dir = 'down';
        }

        if (keys['ArrowLeft'] || keys['KeyA']) {
            dx = -player.speed;
            player.dir = 'left';
        } else if (keys['ArrowRight'] || keys['KeyD']) {
            dx = player.speed;
            player.dir = 'right';
        }

        // Bounding boxes check
        // Player hitbox is a narrow rectangle at the feet (for nice RPG layering)
        const hitboxOffsetW = 4;
        const hitboxOffsetH = 14;
        const hitboxW = player.width - hitboxOffsetW * 2;
        const hitboxH = player.height - hitboxOffsetH;

        // X movement with collision checking
        if (dx !== 0) {
            let nextX = player.x + dx;
            let hitX = nextX + hitboxOffsetW;
            let hitY = player.y + hitboxOffsetH;

            // Check four corners of feet bounding box
            let colL = Math.floor(hitX / TILE_SIZE);
            let colR = Math.floor((hitX + hitboxW) / TILE_SIZE);
            let rowT = Math.floor(hitY / TILE_SIZE);
            let rowB = Math.floor((hitY + hitboxH) / TILE_SIZE);

            if (!isSolidTile(colL, rowT) && !isSolidTile(colR, rowT) &&
                !isSolidTile(colL, rowB) && !isSolidTile(colR, rowB)) {
                player.x = nextX;
            }
        }

        // Y movement with collision checking
        if (dy !== 0) {
            let nextY = player.y + dy;
            let hitX = player.x + hitboxOffsetW;
            let hitY = nextY + hitboxOffsetH;

            let colL = Math.floor(hitX / TILE_SIZE);
            let colR = Math.floor((hitX + hitboxW) / TILE_SIZE);
            let rowT = Math.floor(hitY / TILE_SIZE);
            let rowB = Math.floor((hitY + hitboxH) / TILE_SIZE);

            if (!isSolidTile(colL, rowT) && !isSolidTile(colR, rowT) &&
                !isSolidTile(colL, rowB) && !isSolidTile(colR, rowB)) {
                player.y = nextY;
            }
        }

        // Prevent walking out of map boundaries
        player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
        player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
    };

    const drawMap = () => {
        // Draw floors & walls
        for (let r = 0; r < MAP_ROWS; r++) {
            for (let c = 0; c < MAP_COLS; c++) {
                const tileType = mapLayout[r][c];
                let img = sprites.woodFloor;
                if (tileType === 1) img = sprites.brickWall;
                else if (tileType === 3) img = sprites.grass;
                else if (tileType === 4) img = sprites.path;
                ctx.drawImage(img, c * TILE_SIZE, r * TILE_SIZE);
            }
        }

        // Draw static furniture / structures
        structures.forEach(s => {
            const img = sprites[s.tile];
            if (img) {
                ctx.drawImage(img, s.col * TILE_SIZE, s.row * TILE_SIZE);
            }
        });
    };

    // Keep track of fire animation particles
    let particles = [];
    const updateFireParticles = () => {
        // Find fireplace location (col: 20, row: 1) -> px: 640, 32
        const fx = 20 * TILE_SIZE + 16;
        const fy = 1 * TILE_SIZE + 18;

        if (Math.random() < 0.25) {
            particles.push({
                x: fx - 8 + Math.random() * 16,
                y: fy,
                vy: -0.2 - Math.random() * 0.4,
                life: 30 + Math.random() * 20,
                color: Math.random() > 0.5 ? '#ef4444' : '#f97316'
            });
        }

        particles.forEach((p, idx) => {
            p.y += p.vy;
            p.life--;
            if (p.life <= 0) particles.splice(idx, 1);
        });
    };

    const drawFireParticles = () => {
        particles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, 2, 2);
        });
    };

    const drawCharacters = () => {
        // Draw Suspects
        suspects.forEach(s => {
            const img = sprites[s.id];
            if (img) {
                ctx.drawImage(img, s.col * TILE_SIZE, s.row * TILE_SIZE);

                // Little magnifying glass hovering icon if player hasn't verified both of their clues
                const hasClue1 = verifiedEvidence[`${s.id}_clue1`];
                const hasClue2 = verifiedEvidence[`${s.id}_clue2`];
                if (!hasClue1 || !hasClue2) {
                    ctx.fillStyle = '#fbbf24';
                    ctx.beginPath();
                    ctx.arc(s.col * TILE_SIZE + 16, s.row * TILE_SIZE - 6, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        });

        // Draw Player (layering checks could be implemented, but simple draw is fine for now)
        ctx.drawImage(sprites.detective, player.x, player.y);
    };

    const gameLoop = () => {
        // Clear Canvas
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Render game world behind overlays
        if (gameState === 'play' || gameState === 'dialogue' || gameState === 'notebook' || gameState === 'deduction') {
            if (gameState === 'play') {
                updatePhysics();
                checkInteractables();
            }
            updateFireParticles();

            drawMap();
            drawFireParticles();
            drawCharacters();
        }

        requestAnimationFrame(gameLoop);
    };


    /* =========================================================
       12. GAME INITIALIZATION & SCREEN TRIGGER CONTROLS
       ========================================================= */
    const startGame = () => {
        document.getElementById('title-screen').classList.add('hidden');
        document.getElementById('gameplay-menu').classList.remove('hidden');
        gameState = 'play';
        playSound('interact');
    };

    const restartGame = () => {
        // Reset player position
        player.x = 12 * TILE_SIZE;
        player.y = 10 * TILE_SIZE;
        player.dir = 'down';

        // Clear evidence log
        for (let key in verifiedEvidence) {
            delete verifiedEvidence[key];
        }

        // Reset suspect states
        suspects.forEach(s => {
            s.completed = false;
            if (s.id === 'guest') {
                s.secretRevealed = false;
                s.prompts.clue2 = "guest / drink / champagne (continuous action)";
            }
        });

        // Reset clue inspect states
        investigatePoints.forEach(p => p.interacted = false);

        // Reset overlays and selects
        document.getElementById('end-screen').classList.add('hidden');
        document.getElementById('select-killer').selectedIndex = 0;
        document.getElementById('select-motive').selectedIndex = 0;
        document.getElementById('select-evidence').selectedIndex = 0;

        updateNotebookBadge();
        gameState = 'play';
        document.getElementById('gameplay-menu').classList.remove('hidden');
    };

    // Button event wiring
    document.getElementById('btn-start-game').addEventListener('click', startGame);
    document.getElementById('btn-open-notebook').addEventListener('click', () => openNotebook());
    document.getElementById('btn-close-notebook').addEventListener('click', closeNotebook);
    document.getElementById('btn-open-deduction').addEventListener('click', openDeduction);
    document.getElementById('btn-close-deduction').addEventListener('click', closeDeduction);
    document.getElementById('link-to-deduction').addEventListener('click', () => {
        closeNotebook();
        openDeduction();
    });
    document.getElementById('btn-submit-accusation').addEventListener('click', submitAccusation);
    document.getElementById('btn-restart-game').addEventListener('click', restartGame);

    // Initializer
    initSprites();
    updateNotebookBadge();

    // Start rendering loops
    gameLoop();

});
