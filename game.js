import * as THREE from "three";
import {
    GLTFLoader
} from "three/addons/loaders/GLTFLoader.js";

// ==========================================================
// GAME STATE
// ==========================================================

let gameState = "downstairs";
let hasBat = false;

let yaw = 0;
let pitch = 0;

let lookingAtBat = false;
let statusTimer;


// ==========================================================
// THREE.JS SETUP
// ==========================================================

const scene = new THREE.Scene();
const modelLoader =
    new GLTFLoader();
scene.background =
    new THREE.Color(0x070809);

scene.fog =
    new THREE.Fog(
        0x070809,
        12,
        38
    );

const camera =
    new THREE.PerspectiveCamera(
        70,
        window.innerWidth /
        window.innerHeight,
        0.1,
        120
    );


camera.position.set(
    0,
    1.7,
    5
);

camera.rotation.order =
    "YXZ";


const renderer =
    new THREE.WebGLRenderer({
        antialias: true
    });


renderer.setSize(
    window.innerWidth,
    window.innerHeight
);


renderer.setPixelRatio(
    Math.min(
        window.devicePixelRatio,
        2
    )
);


document.body.appendChild(
    renderer.domElement
);


// ==========================================================
// HTML UI
// ==========================================================

const intro =
    document.getElementById("intro");

const choices =
    document.getElementById("choices");

const batChoice =
    document.getElementById("batChoice");

const hideChoice =
    document.getElementById("hideChoice");

const statusText =
    document.getElementById("status");


if (
    !intro ||
    !choices ||
    !batChoice ||
    !hideChoice ||
    !statusText
) {
    throw new Error(
        "Required UI is missing from index.html."
    );
}


// ==========================================================
// STATUS MESSAGE
// ==========================================================

function showStatus(
    message,
    duration = 3500
) {

    if (statusTimer) {
        window.clearTimeout(
            statusTimer
        );
    }


    statusText.textContent =
        message;

    statusText.style.display =
        "block";


    statusTimer =
        window.setTimeout(
            () => {
                statusText.style.display =
                    "none";
            },
            duration
        );
}


// ==========================================================
// FADE SCREEN
// ==========================================================

const fadeScreen =
    document.createElement("div");


fadeScreen.style.position =
    "fixed";

fadeScreen.style.inset =
    "0";

fadeScreen.style.background =
    "black";

fadeScreen.style.opacity =
    "0";

fadeScreen.style.zIndex =
    "500";

fadeScreen.style.pointerEvents =
    "none";

fadeScreen.style.transition =
    "opacity 0.65s ease";


document.body.appendChild(
    fadeScreen
);


function fadeToBlack(
    action
) {

    fadeScreen.style.opacity =
        "1";


    window.setTimeout(
        () => {

            action();


            window.setTimeout(
                () => {
                    fadeScreen.style.opacity =
                        "0";
                },
                200
            );

        },
        700
    );
}


// ==========================================================
// GLOWING ACTION BUTTONS
// ==========================================================

function applyButtonGlow(
    button
) {

    button.style.color =
        "#ff5555";

    button.style.background =
        "rgba(12, 0, 0, 0.92)";

    button.style.border =
        "1px solid #ff3333";

    button.style.borderRadius =
        "4px";

    button.style.padding =
        "15px 22px";

    button.style.fontWeight =
        "bold";

    button.style.letterSpacing =
        "1px";

    button.style.cursor =
        "pointer";

    button.style.textShadow =
        "0 0 6px red";

    button.style.boxShadow =
        "0 0 9px rgba(255,0,0,0.65)";

    button.style.transition =
        "all 0.15s ease";


    button.addEventListener(
        "mouseenter",
        () => {

            button.style.color =
                "white";

            button.style.background =
                "#580000";

            button.style.textShadow =
                "0 0 8px red, 0 0 16px red";

            button.style.boxShadow =
                "0 0 12px red, " +
                "0 0 26px rgba(255,0,0,0.85)";

            button.style.transform =
                "translateY(-2px)";
        }
    );


    button.addEventListener(
        "mouseleave",
        () => {

            button.style.color =
                "#ff5555";

            button.style.background =
                "rgba(12,0,0,0.92)";

            button.style.textShadow =
                "0 0 6px red";

            button.style.boxShadow =
                "0 0 9px rgba(255,0,0,0.65)";

            button.style.transform =
                "translateY(0)";
        }
    );


    button.addEventListener(
        "mousedown",
        () => {

            button.style.color =
                "white";

            button.style.background =
                "#950000";

            button.style.boxShadow =
                "0 0 18px red, 0 0 38px red";

            button.style.transform =
                "scale(0.97)";
        }
    );


    button.addEventListener(
        "mouseup",
        () => {

            button.style.background =
                "#580000";

            button.style.transform =
                "translateY(-2px)";
        }
    );
}


applyButtonGlow(
    batChoice
);

applyButtonGlow(
    hideChoice
);


// ==========================================================
// TAKE BAT PROMPT
// ==========================================================

// Add the pulsing glow animation to the page.
const promptAnimationStyle =
    document.createElement("style");

promptAnimationStyle.textContent = `
    @keyframes horrorPromptPulse {
        0%, 100% {
            color: #ff6666;

            text-shadow:
                0 0 6px #ff0000,
                0 0 12px #ff0000;

            box-shadow:
                0 0 10px rgba(255, 0, 0, 0.75),
                0 0 20px rgba(255, 0, 0, 0.4);

            transform:
                translateX(-50%) scale(1);
        }

        50% {
            color: #ffffff;

            text-shadow:
                0 0 10px #ffffff,
                0 0 18px #ff0000,
                0 0 28px #ff0000;

            box-shadow:
                0 0 16px #ff0000,
                0 0 34px rgba(255, 0, 0, 0.9);

            transform:
                translateX(-50%) scale(1.04);
        }
    }
`;

document.head.appendChild(
    promptAnimationStyle
);
batChoice.style.animation =
    "choiceButtonPulse 1.35s ease-in-out infinite";

hideChoice.style.animation =
    "choiceButtonPulse 1.35s ease-in-out infinite";

batChoice.style.animationDelay =
    "0s";

hideChoice.style.animationDelay =
    "0.28s";

// Create the TAKE BAT prompt.
const interactPrompt =
    document.createElement("div");

interactPrompt.textContent =
    "TAKE BAT";

interactPrompt.style.position =
    "fixed";

interactPrompt.style.left =
    "50%";

interactPrompt.style.bottom =
    "105px";

interactPrompt.style.transform =
    "translateX(-50%)";

interactPrompt.style.zIndex =
    "100";

interactPrompt.style.padding =
    "13px 22px";

interactPrompt.style.color =
    "#ff6666";

interactPrompt.style.background =
    "rgba(18, 0, 0, 0.94)";

interactPrompt.style.border =
    "2px solid #ff3333";

interactPrompt.style.borderRadius =
    "5px";

interactPrompt.style.fontFamily =
    "Arial, sans-serif";

interactPrompt.style.fontSize =
    "16px";

interactPrompt.style.fontWeight =
    "bold";

interactPrompt.style.letterSpacing =
    "2px";

interactPrompt.style.textShadow =
    "0 0 8px red, 0 0 16px red";

interactPrompt.style.boxShadow =
    "0 0 12px red, 0 0 26px rgba(255, 0, 0, 0.7)";


// Keep clicks passing through to the 3D canvas.
// Do not change this to "auto".
interactPrompt.style.pointerEvents =
    "none";


// Pulse whenever the prompt is visible.
interactPrompt.style.animation =
    "horrorPromptPulse 1.15s ease-in-out infinite";


// Start hidden.
interactPrompt.style.display =
    "none";

document.body.appendChild(
    interactPrompt
);
// ==========================================================
// MATERIALS
// ==========================================================

const wallMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x625a53,
        roughness: 1
    });


const floorMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x35251b,
        roughness: 0.9
    });


const woodMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x41291b,
        roughness: 0.85
    });


const stairMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x2a1810,
        roughness: 0.8
    });


const couchMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x292b2e,
        roughness: 1
    });


const counterMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x87837e,
        roughness: 0.5
    });


const metalMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x60666a,
        metalness: 0.4,
        roughness: 0.45
    });


// ==========================================================
// BOX CREATION HELPER
// ==========================================================

function addBox(
    group,
    width,
    height,
    depth,
    material,
    x,
    y,
    z
) {

    const mesh =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                width,
                height,
                depth
            ),

            material
        );


    mesh.position.set(
        x,
        y,
        z
    );


    group.add(mesh);


    return mesh;
}


// ==========================================================
// CLEAN DOWNSTAIRS VISUAL REPLACEMENT
// ==========================================================

const downstairs =
    new THREE.Group();

scene.add(downstairs);


// ==========================================================
// DOWNSTAIRS MATERIALS
// ==========================================================

const downstairsWallMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x746d65,
        roughness: 0.96
    });


const downstairsCeilingMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x312c28,
        roughness: 1
    });


const downstairsFloorBaseMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x26170f,
        roughness: 0.88
    });


const downstairsFloorPlankA =
    new THREE.MeshStandardMaterial({
        color: 0x3c271b,
        roughness: 0.82
    });


const downstairsFloorPlankB =
    new THREE.MeshStandardMaterial({
        color: 0x493023,
        roughness: 0.84
    });


const downstairsTrimMaterial =
    new THREE.MeshStandardMaterial({
        color: 0xa29689,
        roughness: 0.9
    });


const downstairsDarkWood =
    new THREE.MeshStandardMaterial({
        color: 0x29180f,
        roughness: 0.84
    });


const downstairsMediumWood =
    new THREE.MeshStandardMaterial({
        color: 0x493022,
        roughness: 0.8
    });


const downstairsLightWood =
    new THREE.MeshStandardMaterial({
        color: 0x7b4b2b,
        roughness: 0.74
    });


const downstairsBlackMetal =
    new THREE.MeshStandardMaterial({
        color: 0x151515,
        metalness: 0.38,
        roughness: 0.52
    });


const downstairsCounterMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x918b83,
        roughness: 0.46
    });


const downstairsCouchMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x25272a,
        roughness: 1
    });


const downstairsCushionMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x34363a,
        roughness: 1
    });


// ==========================================================
// HOUSE SHELL
// ==========================================================

// Base floor.

addBox(
    downstairs,
    18,
    0.2,
    20,
    downstairsFloorBaseMaterial,
    0,
    -0.1,
    0
);


// Back wall.

addBox(
    downstairs,
    18,
    5,
    0.2,
    downstairsWallMaterial,
    0,
    2.5,
    -10
);


// Left wall.

addBox(
    downstairs,
    0.2,
    5,
    20,
    downstairsWallMaterial,
    -9,
    2.5,
    0
);


// Right wall.

addBox(
    downstairs,
    0.2,
    5,
    20,
    downstairsWallMaterial,
    9,
    2.5,
    0
);


// Ceiling.

addBox(
    downstairs,
    18,
    0.2,
    20,
    downstairsCeilingMaterial,
    0,
    5,
    0
);


// ==========================================================
// WOOD FLOOR
// ==========================================================

const floorBoardCount = 18;

const floorBoardWidth = 0.97;


for (
    let boardIndex = 0;
    boardIndex < floorBoardCount;
    boardIndex++
) {

    addBox(
        downstairs,
        floorBoardWidth,
        0.025,
        19.5,

        boardIndex % 2 === 0
            ? downstairsFloorPlankA
            : downstairsFloorPlankB,

        -8.48 +
        boardIndex,

        0.018,

        0
    );
}


// Dark seams between boards.

const downstairsFloorSeam =
    new THREE.MeshBasicMaterial({
        color: 0x160c08
    });


for (
    let seamIndex = 0;
    seamIndex < floorBoardCount - 1;
    seamIndex++
) {

    addBox(
        downstairs,
        0.018,
        0.01,
        19.5,
        downstairsFloorSeam,
        -7.98 + seamIndex,
        0.038,
        0
    );
}


// ==========================================================
// BASEBOARDS
// ==========================================================

addBox(
    downstairs,
    0.16,
    0.19,
    19.6,
    downstairsTrimMaterial,
    -8.84,
    0.095,
    0
);


addBox(
    downstairs,
    0.16,
    0.19,
    19.6,
    downstairsTrimMaterial,
    8.84,
    0.095,
    0
);


addBox(
    downstairs,
    17.6,
    0.19,
    0.16,
    downstairsTrimMaterial,
    0,
    0.095,
    -9.84
);


// ==========================================================
// CLEAN STAIRCASE
// ==========================================================

const staircaseGroup =
    new THREE.Group();

downstairs.add(staircaseGroup);


const stairCount = 11;

const stairRise = 0.29;

const stairRun = 0.58;

const stairWidth = 3.55;

const stairDepth = 0.64;

const stairStartZ = -2.55;


// Each stair is a solid block. This avoids gaps and
// disconnected floating pieces.

for (
    let stairIndex = 0;
    stairIndex < stairCount;
    stairIndex++
) {

    const blockHeight =
        (stairIndex + 1) *
        stairRise;


    const stairZ =
        stairStartZ -
        stairIndex *
        stairRun;


    // Thin vertical riser instead of a giant
// solid block extending down to the floor.

addBox(
    staircaseGroup,

    stairWidth,

    stairRise,

    0.12,

    downstairsDarkWood,

    0,

    blockHeight -
    stairRise / 2,

    stairZ +
    stairDepth / 2 -
    0.05
);


    // Lighter tread surface.

    addBox(
        staircaseGroup,
        stairWidth + 0.08,
        0.075,
        stairDepth + 0.05,
        downstairsMediumWood,
        0,
        blockHeight + 0.037,
        stairZ
    );
}


// Top landing.

const topStepHeight =
    stairCount *
    stairRise;


const topStepZ =
    stairStartZ -
    (stairCount - 1) *
    stairRun;


addBox(
    staircaseGroup,
    stairWidth,
    0.16,
    1.65,
    downstairsMediumWood,
    0,
    topStepHeight + 0.08,
    topStepZ - 0.95
);


// ==========================================================
// UPSTAIRS OPENING
// ==========================================================

const darkOpeningMaterial =
    new THREE.MeshBasicMaterial({
        color: 0x030303
    });


addBox(
    staircaseGroup,
    3.45,
    1.72,
    0.12,
    darkOpeningMaterial,
    0,
    4.12,
    -9.72
);


// Doorway trim.

addBox(
    staircaseGroup,
    0.15,
    1.8,
    0.18,
    downstairsTrimMaterial,
    -1.82,
    4.1,
    -9.56
);


addBox(
    staircaseGroup,
    0.15,
    1.8,
    0.18,
    downstairsTrimMaterial,
    1.82,
    4.1,
    -9.56
);


addBox(
    staircaseGroup,
    3.78,
    0.15,
    0.18,
    downstairsTrimMaterial,
    0,
    4.95,
    -9.56
);


// ==========================================================
// ACCURATE HANDRAIL HELPER
// ==========================================================

// This creates a beam whose ends sit exactly on two points.
// It prevents the rails from tilting in the wrong direction.

function addBeamBetweenPoints(
    group,
    start,
    end,
    thickness,
    material
) {

    const direction =
        new THREE.Vector3()
            .subVectors(
                end,
                start
            );


    const length =
        direction.length();


    const midpoint =
        new THREE.Vector3()
            .addVectors(
                start,
                end
            )
            .multiplyScalar(
                0.5
            );


    const beam =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                thickness,
                thickness,
                length
            ),

            material
        );


    beam.position.copy(
        midpoint
    );


    beam.quaternion.setFromUnitVectors(

        new THREE.Vector3(
            0,
            0,
            1
        ),

        direction.normalize()
    );


    group.add(
        beam
    );


    return beam;
}


// ==========================================================
// STAIR RAILS
// ==========================================================

for (
    const side
    of [-1, 1]
) {

    const railX =
        side * 1.78;


    const railStart =
        new THREE.Vector3(
            railX,
            1.12,
            -2.35
        );


    const railEnd =
        new THREE.Vector3(
            railX,
            topStepHeight + 1,
            topStepZ - 0.25
        );


    addBeamBetweenPoints(
        staircaseGroup,
        railStart,
        railEnd,
        0.11,
        downstairsDarkWood
    );


    // Bottom newel post.

    addBox(
        staircaseGroup,
        0.24,
        1.25,
        0.24,
        downstairsDarkWood,
        railX,
        0.625,
        -2.25
    );


    addBox(
        staircaseGroup,
        0.34,
        0.11,
        0.34,
        downstairsLightWood,
        railX,
        1.3,
        -2.25
    );


    // Fewer, evenly spaced balusters.

    for (
        let balusterIndex = 0;
        balusterIndex < 6;
        balusterIndex++
    ) {

        const matchingStep =
            Math.min(
                balusterIndex * 2,
                stairCount - 1
            );


        const baseY =
            (matchingStep + 1) *
            stairRise;


        const balusterZ =
            stairStartZ -
            matchingStep *
            stairRun;


        const railProgress =
            matchingStep /
            (stairCount - 1);


        const railY =
            THREE.MathUtils.lerp(
                railStart.y,
                railEnd.y,
                railProgress
            );


        const balusterHeight =
            Math.max(
                0.58,
                railY - baseY
            );


        addBox(
            staircaseGroup,
            0.065,
            balusterHeight,
            0.065,
            downstairsDarkWood,
            railX,
            baseY +
            balusterHeight / 2,
            balusterZ
        );
    }
}


// ==========================================================
// LIVING ROOM - BASED ON left.PNG
// ==========================================================

const livingRoomGroup =
    new THREE.Group();

downstairs.add(livingRoomGroup);


// ==========================================================
// MATERIALS
// ==========================================================

const sofaDark =
    new THREE.MeshStandardMaterial({
        color: 0x292827,
        roughness: 0.96
    });

const sofaSoft =
    new THREE.MeshStandardMaterial({
        color: 0x393633,
        roughness: 1
    });

const pillowCream =
    new THREE.MeshStandardMaterial({
        color: 0x82786f,
        roughness: 1
    });

const blanketCream =
    new THREE.MeshStandardMaterial({
        color: 0xaaa097,
        roughness: 1
    });

const blanketMustard =
    new THREE.MeshStandardMaterial({
        color: 0x8c5b21,
        roughness: 1
    });

const tableWhite =
    new THREE.MeshStandardMaterial({
        color: 0xa69f94,
        roughness: 0.82
    });

const tableWood =
    new THREE.MeshStandardMaterial({
        color: 0x382116,
        roughness: 0.72
    });

const frameMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x171313,
        roughness: 0.72
    });


// ==========================================================
// PATTERNED-LOOK RUG
// ==========================================================

addBox(
    livingRoomGroup,
    5.8, 0.025, 4.1,
    new THREE.MeshStandardMaterial({
        color: 0x413a36,
        roughness: 1
    }),
    -5.0, 0.055, 0.6
);


// Simple inset bands create more visual texture.

for (
    const inset
    of [0.18, 0.34]
) {

    const rugBorder =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                5.8 - inset * 2,
                0.012,
                4.1 - inset * 2
            ),
            new THREE.MeshBasicMaterial({
                color:
                    inset < 0.3
                        ? 0x282321
                        : 0x514944,
                wireframe: true
            })
        );

    rugBorder.position.set(
        -5,
        0.073 + inset * 0.01,
        0.6
    );

    livingRoomGroup.add(rugBorder);
}



// ==========================================================
// PILLOWS
// ==========================================================

const pillow1 =
    addBox(
        livingRoomGroup,
        0.72, 0.68, 0.23,
        pillowCream,
        -6.76, 1.18, -1.82
    );

pillow1.rotation.z = -0.18;


const pillow2 =
    addBox(
        livingRoomGroup,
        0.72, 0.7, 0.23,
        pillowCream,
        -3.55, 1.2, -1.84
    );

pillow2.rotation.z = 0.11;


// ==========================================================
// DRAPED BLANKETS
// ==========================================================

// Cream blanket over sofa back.

const creamBlanket =
    addBox(
        livingRoomGroup,
        1.15, 0.055, 2.05,
        blanketCream,
        -5.45, 1.48, -1.55
    );

creamBlanket.rotation.x = 0.28;


// Mustard blanket across right seat.

const mustardBlanket =
    addBox(
        livingRoomGroup,
        2.2, 0.055, 1.35,
        blanketMustard,
        -4.25, 0.9, -1.35
    );

mustardBlanket.rotation.z = -0.06;


// ==========================================================
// TWO-TONE COFFEE TABLE
// ==========================================================

// White base.

addBox(
    livingRoomGroup,
    3.25, 0.56, 1.55,
    tableWhite,
    -5.0, 0.36, 0.72
);


// Dark wooden top.

addBox(
    livingRoomGroup,
    3.42, 0.14, 1.67,
    tableWood,
    -5.0, 0.72, 0.72
);


// Four legs.

for (
    const pos
    of [
        [-6.35, 0.26, 0.18],
        [-3.65, 0.26, 0.18],
        [-6.35, 0.26, 1.26],
        [-3.65, 0.26, 1.26]
    ]
) {

    addBox(
        livingRoomGroup,
        0.14, 0.52, 0.14,
        tableWhite,
        pos[0], pos[1], pos[2]
    );
}


// Drawer faces.

for (
    const x
    of [-5.85, -5.0, -4.15]
) {

    addBox(
        livingRoomGroup,
        0.7, 0.31, 0.025,
        tableWhite,
        x, 0.44, 1.505
    );


    // Knob.

    const knob =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.045,
                12,
                12
            ),
            downstairsBlackMetal
        );

    knob.position.set(
        x,
        0.44,
        1.54
    );

    livingRoomGroup.add(knob);
}


// ==========================================================
// FLOWERS ON TABLE
// ==========================================================

// Vase.

const flowerVase =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.13, 0.16, 0.32, 18
        ),
        tableWhite
    );

flowerVase.position.set(
    -4.72, 0.96, 0.67
);

livingRoomGroup.add(flowerVase);


// Stems + flower heads.

for (
    let i = 0;
    i < 7;
    i++
) {

    const angle =
        (i / 7) *
        Math.PI * 2;

    const stem =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.008, 0.008, 0.35, 6
            ),
            new THREE.MeshStandardMaterial({
                color: 0x344226
            })
        );

    stem.position.set(
        -4.72 +
        Math.cos(angle) * 0.1,
        1.2,
        0.67 +
        Math.sin(angle) * 0.1
    );

    livingRoomGroup.add(stem);


    const bloom =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.07, 10, 10
            ),
            new THREE.MeshStandardMaterial({
                color: 0xd0c3ae,
                roughness: 1
            })
        );

    bloom.position.set(
        stem.position.x,
        1.39 +
        (i % 2) * 0.05,
        stem.position.z
    );

    livingRoomGroup.add(bloom);
}


// ==========================================================
// SIDE TABLE + LAMP
// ==========================================================

addBox(
    livingRoomGroup,
    0.9, 0.13, 0.85,
    tableWood,
    -2.52, 0.68, -1.9
);


addBox(
    livingRoomGroup,
    0.1, 0.65, 0.1,
    tableWood,
    -2.52, 0.34, -1.9
);


const lampBase =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.14, 0.18, 0.36, 16
        ),
        downstairsBlackMetal
    );

lampBase.position.set(
    -2.52, 1.0, -1.9
);

livingRoomGroup.add(lampBase);


const lampShade =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.25, 0.38, 0.46,
            20, 1, true
        ),
        new THREE.MeshStandardMaterial({
            color: 0x9b8c7d,
            roughness: 1
        })
    );

lampShade.position.set(
    -2.52, 1.42, -1.9
);

livingRoomGroup.add(lampShade);


// ==========================================================
// TV CONSOLE
// ==========================================================

addBox(
    livingRoomGroup,
    3.0, 1.0, 0.65,
    downstairsDarkWood,
    -4.9, 0.5, -6.65
);


// Shelf openings.

for (
    const x
    of [-5.7, -4.9, -4.1]
) {

    addBox(
        livingRoomGroup,
        0.62, 0.40, 0.05,
        new THREE.MeshBasicMaterial({
            color: 0x0e0d0c
        }),
        x, 0.42, -6.3
    );
}


// Books in console.

const bookColors = [
    0x5e4234,
    0x29394c,
    0x6c5b44,
    0x393432
];


for (
    let i = 0;
    i < 4;
    i++
) {

    addBox(
        livingRoomGroup,
        0.38, 0.075, 0.28,
        new THREE.MeshStandardMaterial({
            color: bookColors[i],
            roughness: 0.88
        }),
        -4.9,
        0.34 + i * 0.08,
        -6.25
    );
}


// ==========================================================
// LARGE TV
// ==========================================================

addBox(
    livingRoomGroup,
    3.1, 1.72, 0.10,
    downstairsBlackMetal,
    -4.9, 2.03, -6.78
);


addBox(
    livingRoomGroup,
    2.9, 1.52, 0.025,
    new THREE.MeshBasicMaterial({
        color: 0x030405
    }),
    -4.9, 2.03, -6.71
);


// ==========================================================
// TALL PLANT
// ==========================================================

const plantPot =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.33, 0.27, 0.7, 20
        ),
        new THREE.MeshStandardMaterial({
            color: 0x68615b,
            roughness: 0.9
        })
    );

plantPot.position.set(
    -3.7, 0.35, -6.15
);

livingRoomGroup.add(plantPot);


const plantStemMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x29351e,
        roughness: 1
    });


for (
    let i = 0;
    i < 9;
    i++
) {

    const stem =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.018, 0.026, 1.45, 7
            ),
            plantStemMaterial
        );

    stem.position.set(
        -3.7 +
        (i % 3 - 1) * 0.12,
        1.28,
        -6.15 +
        (i % 2) * 0.08
    );

    stem.rotation.z =
        (i - 4) * 0.055;

    livingRoomGroup.add(stem);


    for (
        let leafIndex = 0;
        leafIndex < 3;
        leafIndex++
    ) {

        const leaf =
            new THREE.Mesh(
                new THREE.SphereGeometry(
                    0.12, 8, 6
                ),
                new THREE.MeshStandardMaterial({
                    color:
                        leafIndex % 2 === 0
                            ? 0x25331e
                            : 0x344128,
                    roughness: 1
                })
            );

        leaf.scale.set(
            1.45, 0.45, 0.55
        );

        leaf.position.set(
            stem.position.x +
            (leafIndex - 1) * 0.14,
            1.25 +
            leafIndex * 0.38,
            stem.position.z
        );

        livingRoomGroup.add(leaf);
    }
}


// ==========================================================
// WALL ART ABOVE SOFA
// ==========================================================

// Dark picture-frame material.
const wallArtFrameMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x181513,
        roughness: 0.72
    });


// Warm matting around each picture.
const wallArtMatMaterial =
    new THREE.MeshStandardMaterial({
        color: 0xb5aa9c,
        roughness: 0.95
    });


// Three muted landscape colors.
// These aren't final artwork yet, but they'll read much more
// naturally than the current gray floating rectangles.
const wallArtColors = [
    0x53605a,
    0x62584b,
    0x4b555c
];


const wallArtData = [
    {
        z: -0.5,
        y: 2.65,
        width: 1.05,
        height: 0.82
    },
    {
        z: -1.75,
        y: 2.72,
        width: 1.18,
        height: 0.92
    },
    {
        z: -3.1,
        y: 2.65,
        width: 1.05,
        height: 0.82
    }
];



for (
    let artIndex = 0;
    artIndex < wallArtData.length;
    artIndex++
) {

    const art =
        wallArtData[artIndex];


    // ------------------------------------------------------
    // OUTER FRAME
    // ------------------------------------------------------

    addBox(
        livingRoomGroup,

        art.width,
        art.height,
        0.055,

        wallArtFrameMaterial,

        art.x,
        art.y,

        -2.42
    );


    // ------------------------------------------------------
    // LIGHT MAT
    // ------------------------------------------------------

    addBox(
        livingRoomGroup,

        art.width - 0.12,
        art.height - 0.12,
        0.025,

        wallArtMatMaterial,

        art.x,
        art.y,

        -2.385
    );


    // ------------------------------------------------------
    // ARTWORK AREA
    // ------------------------------------------------------

    addBox(
        livingRoomGroup,

        art.width - 0.25,
        art.height - 0.25,
        0.018,

        new THREE.MeshStandardMaterial({
            color:
                wallArtColors[
                    artIndex
                ],

            roughness: 1
        }),

        art.x,
        art.y,

        -2.365
    );
}
// ==========================================================
// DIM LAMP LIGHT
// ==========================================================

const livingRoomLampLight =
    new THREE.PointLight(
        0xffc58e,
        0.55,
        4.5
    );

livingRoomLampLight.position.set(
    -2.52,
    1.45,
    -1.8
);

livingRoomGroup.add(
    livingRoomLampLight
);


// ==========================================================
// SHADOWS
// ==========================================================

livingRoomGroup.traverse(
    (object) => {

        if (object.isMesh) {

            object.castShadow = true;
            object.receiveShadow = true;
        }
    }
);

// ==========================================================
// LOAD + AUTO-SIZE REAL SOFA
// ==========================================================

modelLoader.load(
    "./assets/haven-sofa.glb",

    (gltf) => {

        const havenSofa =
            gltf.scene;


        // Measure the model at its original scale.
        const originalBox =
            new THREE.Box3().setFromObject(
                havenSofa
            );


        const originalSize =
            originalBox.getSize(
                new THREE.Vector3()
            );


        const originalCenter =
            originalBox.getCenter(
                new THREE.Vector3()
            );


        console.log(
            "SOFA ORIGINAL SIZE:",
            originalSize
        );


        // Stop if the GLB contains no measurable geometry.
        if (
            originalSize.lengthSq() === 0
        ) {

            console.error(
                "The sofa GLB loaded, but no visible geometry was found."
            );

            return;
        }


        // Center the internal GLB geometry around its parent.
        havenSofa.position.sub(
            originalCenter
        );


        // Normalize its largest dimension to about 4.8 units,
        // which is close to the width of your existing sofa.
        const largestDimension =
            Math.max(
                originalSize.x,
                originalSize.y,
                originalSize.z
            );


        const targetSize =
            4.2;


        const uniformScale =
            targetSize /
            largestDimension;


        havenSofa.scale.setScalar(
            uniformScale
        );


        // Put it inside a wrapper so centering and room
        // placement remain separate.
        const sofaWrapper =
            new THREE.Group();


        sofaWrapper.add(
            havenSofa
        );


        sofaWrapper.position.set(
            -5.35,
            0.05,
            -1.85
        );


        // Start facing the opposite direction because many
        // furniture GLBs use a different forward axis.
        sofaWrapper.rotation.y = 0;


        havenSofa.traverse(
            (object) => {

                if (object.isMesh) {

                    object.castShadow =
                        true;

                    object.receiveShadow =
                        true;
                }
            }
        );


        downstairs.add(
            sofaWrapper
        );


        console.log(
            "SOFA LOADED AND AUTO-SIZED",
            {
                originalSize,
                uniformScale
            }
        );
    },

    (progress) => {

        if (progress.total > 0) {

            console.log(
                `SOFA LOAD: ${
                    Math.round(
                        progress.loaded /
                        progress.total *
                        100
                    )
                }%`
            );
        }
    },

    (error) => {

        console.error(
            "SOFA LOAD ERROR:",
            error
        );
    }
);
// ==========================================================
// KITCHEN
// ==========================================================

// Island body.

addBox(
    downstairs,
    4.25,
    1.65,
    2.05,
    downstairsDarkWood,
    5.1,
    0.825,
    -1
);


// Island counter.

addBox(
    downstairs,
    4.55,
    0.14,
    2.35,
    downstairsCounterMaterial,
    5.1,
    1.72,
    -1
);


// Cabinet-door details.

for (
    let cabinetIndex = 0;
    cabinetIndex < 3;
    cabinetIndex++
) {

    addBox(
        downstairs,
        1.12,
        1.25,
        0.06,
        downstairsMediumWood,
        3.78 +
        cabinetIndex * 1.32,
        0.82,
        0.055
    );


    addBox(
        downstairs,
        0.05,
        0.26,
        0.05,
        downstairsBlackMetal,
        4.15 +
        cabinetIndex * 1.32,
        0.84,
        0.1
    );
}


// Rear kitchen counter.

addBox(
    downstairs,
    5.45,
    1.65,
    0.92,
    downstairsDarkWood,
    5.25,
    0.825,
    -8.85
);


addBox(
    downstairs,
    5.7,
    0.14,
    1.12,
    downstairsCounterMaterial,
    5.25,
    1.72,
    -8.85
);


// Refrigerator.

addBox(
    downstairs,
    1.82,
    3.45,
    1.5,
    downstairsBlackMetal,
    7.35,
    1.725,
    -7.55
);


// Refrigerator handle.

addBox(
    downstairs,
    0.08,
    1.35,
    0.1,
    downstairsTrimMaterial,
    6.62,
    1.9,
    -6.77
);


// ==========================================================
// KITCHEN DETAIL PASS
// ==========================================================

const kitchenDetailGroup =
    new THREE.Group();

downstairs.add(
    kitchenDetailGroup
);


// ==========================================================
// SINK
// ==========================================================

const sinkMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x777b7d,
        metalness: 0.65,
        roughness: 0.3
    });


const sink =
    new THREE.Mesh(
        new THREE.BoxGeometry(
            1.05,
            0.08,
            0.72
        ),
        sinkMaterial
    );


sink.position.set(
    5.25,
    1.82,
    -8.72
);


kitchenDetailGroup.add(
    sink
);


// Dark inset makes the sink look recessed.

addBox(
    kitchenDetailGroup,
    0.82,
    0.035,
    0.52,

    new THREE.MeshStandardMaterial({
        color: 0x34383a,
        metalness: 0.45,
        roughness: 0.38
    }),

    5.25,
    1.87,
    -8.72
);


// ==========================================================
// FAUCET
// ==========================================================

const faucetMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x9b9b98,
        metalness: 0.8,
        roughness: 0.22
    });


const faucetStem =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.035,
            0.045,
            0.48,
            12
        ),
        faucetMaterial
    );


faucetStem.position.set(
    5.25,
    2.09,
    -9.02
);


kitchenDetailGroup.add(
    faucetStem
);


// Faucet spout.

const faucetSpout =
    new THREE.Mesh(
        new THREE.TorusGeometry(
            0.18,
            0.035,
            8,
            20,
            Math.PI
        ),
        faucetMaterial
    );


faucetSpout.rotation.z =
    Math.PI / 2;


faucetSpout.position.set(
    5.25,
    2.3,
    -8.9
);


kitchenDetailGroup.add(
    faucetSpout
);


// ==========================================================
// BACKSPLASH
// ==========================================================

const backsplashMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x696560,
        roughness: 0.68
    });


addBox(
    kitchenDetailGroup,

    5.5,
    1.05,
    0.06,

    backsplashMaterial,

    5.25,
    2.4,
    -9.48
);


// Subtle tile seams.

const groutMaterial =
    new THREE.MeshBasicMaterial({
        color: 0x413e3a
    });


for (
    let x = 2.8;
    x <= 7.7;
    x += 0.65
) {

    addBox(
        kitchenDetailGroup,
        0.012,
        1,
        0.018,
        groutMaterial,
        x,
        2.4,
        -9.44
    );
}


for (
    let y = 2.0;
    y <= 2.8;
    y += 0.38
) {

    addBox(
        kitchenDetailGroup,
        5.4,
        0.012,
        0.018,
        groutMaterial,
        5.25,
        y,
        -9.44
    );
}


// ==========================================================
// ISLAND CABINET HANDLES
// ==========================================================

for (
    let handleIndex = 0;
    handleIndex < 3;
    handleIndex++
) {

    addBox(
        kitchenDetailGroup,

        0.055,
        0.32,
        0.055,

        downstairsBlackMetal,

        4.14 +
        handleIndex * 1.32,

        0.84,

        0.13
    );
}


// ==========================================================
// BAR STOOLS
// ==========================================================

const stoolMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x2a1a12,
        roughness: 0.72
    });


for (
    const stoolX
    of [4.25, 5.4, 6.55]
) {

    // Seat.

    const stoolSeat =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.32,
                0.32,
                0.11,
                20
            ),
            stoolMaterial
        );


    stoolSeat.position.set(
        stoolX,
        1.02,
        0.55
    );


    kitchenDetailGroup.add(
        stoolSeat
    );


    // Legs.

    for (
        const legOffset
        of [-0.18, 0.18]
    ) {

        addBox(
            kitchenDetailGroup,

            0.055,
            0.95,
            0.055,

            stoolMaterial,

            stoolX +
            legOffset,

            0.49,

            0.55
        );
    }
}


// ==========================================================
// CUTTING BOARD
// ==========================================================

const cuttingBoard =
    addBox(
        kitchenDetailGroup,

        0.82,
        0.045,
        0.54,

        downstairsLightWood,

        4.2,
        1.82,
        -1
    );


cuttingBoard.rotation.y =
    -0.12;


// ==========================================================
// SMALL BOWL ON ISLAND
// ==========================================================

const bowl =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.26,
            0.18,
            0.15,
            20
        ),

        new THREE.MeshStandardMaterial({
            color: 0x70665d,
            roughness: 0.65
        })
    );


bowl.position.set(
    5.5,
    1.86,
    -1
);


kitchenDetailGroup.add(
    bowl
);


// ==========================================================
// FRIDGE DETAILS
// ==========================================================

// Vertical seam.

addBox(
    kitchenDetailGroup,

    0.025,
    3.1,
    0.025,

    new THREE.MeshBasicMaterial({
        color: 0x0b0b0b
    }),

    7.35,
    1.72,
    -6.78
);


// Second handle.

addBox(
    kitchenDetailGroup,

    0.065,
    1.2,
    0.08,

    downstairsTrimMaterial,

    7.72,
    1.92,
    -6.76
);


// ==========================================================
// KITCHEN SHADOWS
// ==========================================================

kitchenDetailGroup.traverse(
    (object) => {

        if (object.isMesh) {

            object.castShadow =
                true;

            object.receiveShadow =
                true;
        }
    }
);
// ==========================================================
// POLISHED ENTRY CORNER: UMBRELLA STAND + BAT
// ==========================================================

// ----------------------------------------------------------
// STAND
// ----------------------------------------------------------

const standMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x484440,
        metalness: 0.18,
        roughness: 0.68
    });


const umbrellaStand =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.38,
            0.33,
            0.92,
            32
        ),
        standMaterial
    );


umbrellaStand.position.set(
    -2.48,
    0.46,
    -1.75
);


downstairs.add(
    umbrellaStand
);


// Slightly lighter rim so the container
// doesn't disappear into the darkness.

const standRimMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x777069,
        metalness: 0.27,
        roughness: 0.5
    });


const standRim =
    new THREE.Mesh(
        new THREE.TorusGeometry(
            0.38,
            0.035,
            10,
            32
        ),
        standRimMaterial
    );


standRim.rotation.x =
    Math.PI / 2;


standRim.position.set(
    -2.48,
    0.92,
    -1.75
);


downstairs.add(
    standRim
);


// ----------------------------------------------------------
// UMBRELLAS
// ----------------------------------------------------------

const umbrellaShaftMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x393a3b,
        metalness: 0.18,
        roughness: 0.72
    });


const umbrellaCanopyMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x27292c,
        roughness: 0.92
    });


const umbrellaData = [
    {
        x: -2.64,
        y: 1.25,
        z: -1.77,
        angle: -0.10
    },
    {
        x: -2.49,
        y: 1.28,
        z: -1.74,
        angle: 0.02
    },
    {
        x: -2.34,
        y: 1.22,
        z: -1.77,
        angle: 0.11
    }
];


for (
    const info
    of umbrellaData
) {

    const shaft =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.025,
                0.025,
                1.18,
                10
            ),
            umbrellaShaftMaterial
        );


    shaft.position.set(
        info.x,
        info.y,
        info.z
    );


    shaft.rotation.z =
        info.angle;


    downstairs.add(
        shaft
    );


    // Small folded canopy near the top of each umbrella.

    const foldedCanopy =
        new THREE.Mesh(
            new THREE.ConeGeometry(
                0.11,
                0.58,
                12,
                1,
                true
            ),
            umbrellaCanopyMaterial
        );


    foldedCanopy.position.set(
        info.x,
        info.y + 0.28,
        info.z
    );


    foldedCanopy.rotation.z =
        info.angle;


    downstairs.add(
        foldedCanopy
    );
}


// ----------------------------------------------------------
// BASEBALL BAT
// ----------------------------------------------------------

const batMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x8d5b35,
        roughness: 0.64
    });


const bat =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.065,
            0.135,
            1.78,
            24
        ),
        batMaterial
    );


// Bottom sits visually inside the stand.
// Top leans toward the open room.

bat.position.set(
    -2.17,
    1.24,
    -1.73
);


bat.rotation.z =
    -0.22;


downstairs.add(
    bat
);


// Slightly darker grip at bottom.

const batGrip =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.07,
            0.07,
            0.34,
            16
        ),
        new THREE.MeshStandardMaterial({
            color: 0x3d2518,
            roughness: 0.75
        })
    );


batGrip.position.set(
    -2.36,
    0.39,
    -1.73
);


batGrip.rotation.z =
    -0.22;


downstairs.add(
    batGrip
);


// ----------------------------------------------------------
// INVISIBLE INTERACTION TARGET
// ----------------------------------------------------------

const batHitbox =
    new THREE.Mesh(
        new THREE.BoxGeometry(
            1.45,
            2.25,
            1.45
        ),
        new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            depthWrite: false,
            side: THREE.DoubleSide
        })
    );


batHitbox.position.copy(
    bat.position
);


// IMPORTANT:
// This prevents the invisible interaction box from
// appearing as a dark rectangular shadow.

batHitbox.castShadow =
    false;


batHitbox.receiveShadow =
    false;


downstairs.add(
    batHitbox
);
// Soft fill under the stairs so the space does not
// read as a solid black cube.

const underStairFill =
    new THREE.PointLight(
        0x8f6a52,
        0.7,
        3.8
    );

underStairFill.position.set(
    -1.25,
    1.15,
    -2.9
);

downstairs.add(
    underStairFill
);

// ==========================================================
// CINEMATIC LIGHTING
// ==========================================================

// Dim general light allows the room layout to remain readable.

const ambientLight =
    new THREE.HemisphereLight(
        0x687080,
        0x120a06,
        0.38
    );


scene.add(
    ambientLight
);


// Low warm room light. This should not overpower
// the player's flashlight.

const roomLight =
    new THREE.PointLight(
        0xffc18c,
        2.8,
        12
    );


roomLight.position.set(
    0,
    3.55,
    2
);


scene.add(
    roomLight
);


// Soft kitchen spill.

const kitchenGlow =
    new THREE.PointLight(
        0xd4b28f,
        1.15,
        7
    );


kitchenGlow.position.set(
    5,
    2.7,
    -4.7
);


downstairs.add(
    kitchenGlow
);


// ==========================================================
// CAMERA-FOLLOWING FLASHLIGHT
// ==========================================================

// Keep this exact variable name because later route code
// adjusts flashlight intensity and distance.

const flashlight =
    new THREE.SpotLight(
        0xfff2d8,
        62,
        25,
        Math.PI / 8,
        0.52,
        1.62
    );


flashlight.castShadow =
    true;


flashlight.shadow.mapSize.set(
    1024,
    1024
);


flashlight.shadow.bias =
    -0.0004;


scene.add(
    flashlight
);


scene.add(
    flashlight.target
);


// Small fill light near the camera makes the flashlight
// beam feel less like a perfectly sharp spotlight.

const flashlightFill =
    new THREE.PointLight(
        0xffe6c6,
        0.32,
        3.2
    );


scene.add(
    flashlightFill
);


const flashlightDirection =
    new THREE.Vector3();


// Enable shadows for the rebuilt environment.

renderer.shadowMap.enabled =
    true;


renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;


downstairs.traverse(
    (object) => {

        if (!object.isMesh) {
            return;
        }

        const material =
            object.material;

        const isInvisibleHitbox =
            material &&
            material.transparent === true &&
            material.opacity === 0;

        if (isInvisibleHitbox) {

            object.castShadow = false;
            object.receiveShadow = false;

            return;
        }

        object.castShadow = true;
        object.receiveShadow = true;
    }
);
// Keep this exact function name.

function updateFlashlight() {

    camera.getWorldDirection(
        flashlightDirection
    );


    flashlight.position.copy(
        camera.position
    );


    // Slightly lower than eye level, like a handheld light.

    flashlight.position.y -=
        0.08;


    flashlight.target.position
        .copy(camera.position)
        .addScaledVector(
            flashlightDirection,
            11
        );


    flashlightFill.position
        .copy(camera.position)
        .addScaledVector(
            flashlightDirection,
            0.35
        );


    flashlight.target
        .updateMatrixWorld();
}


    

    flashlight.target
        .updateMatrixWorld();

// ==========================================================
// DOWNSTAIRS THREE-VIEW VISUAL SYSTEM
// ==========================================================

// This layer displays the realistic reference images while
// the existing Three.js scene continues handling interaction.

const downstairsViewLayer =
    document.createElement("div");


downstairsViewLayer.id =
    "downstairsViewLayer";


downstairsViewLayer.style.position =
    "fixed";

downstairsViewLayer.style.inset =
    "0";

downstairsViewLayer.style.zIndex =
    "10";

downstairsViewLayer.style.display =
    "none";

downstairsViewLayer.style.overflow =
    "hidden";


// Critical:
// clicks must continue reaching the Three.js canvas.

downstairsViewLayer.style.pointerEvents =
    "none";


document.body.appendChild(
    downstairsViewLayer
);


// ==========================================================
// VIEW IMAGE HELPER
// ==========================================================

function createDownstairsViewImage(
    src,
    altText
) {

    const image =
        document.createElement("img");


    image.src =
        src;


    image.alt =
        altText;


    image.style.position =
        "absolute";

    image.style.inset =
        "0";

    image.style.width =
        "106%";

    image.style.height =
        "106%";
    
    image.style.left =
    "-3%";

image.style.top =
    "-3%";

    image.style.objectFit =
        "cover";

    image.style.objectPosition =
        "center";

    image.style.opacity =
        "0";

    image.style.transition =
    "opacity 0.32s ease, transform 0.18s ease-out";

image.style.transformOrigin =
    "center center";

image.style.willChange =
    "transform, opacity";

    image.style.userSelect =
        "none";


    image.addEventListener(
        "error",
        () => {

            console.error(
                `Could not load downstairs view: ${src}`
            );
        }
    );


    downstairsViewLayer.appendChild(
        image
    );


    return image;
}


// ==========================================================
// CREATE THE THREE VIEWS
// ==========================================================

const downstairsCenterView =
    createDownstairsViewImage(
        "assets/center.PNG",

        "First-person center view of a dark home interior, facing the staircase and entry area."
    );


const downstairsLeftView =
    createDownstairsViewImage(
        "assets/left.PNG",

        "First-person left view of a dark living room with a sofa, coffee table, patterned rug, television, wall art, plants, and the staircase railing in the foreground."
    );


const downstairsRightView =
    createDownstairsViewImage(
        "assets/right.PNG",

        "First-person right view of the dark kitchen and adjoining downstairs area."
    );


// Start with the staircase image visible.

downstairsCenterView.style.opacity =
    "1";


// ==========================================================
// CINEMATIC VIGNETTE
// ==========================================================

const downstairsViewVignette =
    document.createElement("div");


downstairsViewVignette.style.position =
    "absolute";

downstairsViewVignette.style.inset =
    "0";

downstairsViewVignette.style.zIndex =
    "4";

downstairsViewVignette.style.pointerEvents =
    "none";


// Dark edges keep the photographs visually connected
// to the horror-game atmosphere.

downstairsViewVignette.style.background =
    `
    radial-gradient(
        circle at 50% 52%,
        rgba(0, 0, 0, 0) 20%,
        rgba(0, 0, 0, 0.06) 45%,
        rgba(0, 0, 0, 0.48) 100%
    )
    `;


downstairsViewLayer.appendChild(
    downstairsViewVignette
);


// ==========================================================
// SUBTLE FLASHLIGHT BEAM OVER THE IMAGES
// ==========================================================

const downstairsImageFlashlight =
    document.createElement("div");


downstairsImageFlashlight.style.position =
    "absolute";

downstairsImageFlashlight.style.inset =
    "0";

downstairsImageFlashlight.style.zIndex =
    "3";

downstairsImageFlashlight.style.pointerEvents =
    "none";


// A subtle center glow reinforces the flashlight already
// visible in the reference images.

downstairsImageFlashlight.style.background =
    `
    radial-gradient(
        circle at 50% 53%,
        rgba(255, 242, 216, 0.16) 0%,
        rgba(255, 242, 216, 0.07) 16%,
        rgba(255, 242, 216, 0) 39%
    )
    `;


downstairsImageFlashlight.style.mixBlendMode =
    "screen";


downstairsViewLayer.appendChild(
    downstairsImageFlashlight
);


// ==========================================================
// VIEW STATE
// ==========================================================

let currentDownstairsView =
    "center";


function showDownstairsImageView(
    viewName
) {

    if (
        currentDownstairsView === viewName
    ) {

        return;
    }


    currentDownstairsView =
        viewName;


    downstairsCenterView.style.opacity =
        viewName === "center"
            ? "1"
            : "0";


    downstairsLeftView.style.opacity =
        viewName === "left"
            ? "1"
            : "0";


    downstairsRightView.style.opacity =
        viewName === "right"
            ? "1"
            : "0";
}


// ==========================================================
// UPDATE THREE-VIEW SYSTEM
// ==========================================================

// ==========================================================
// CONTINUOUS DOWNSTAIRS PAN + PARALLAX
// ==========================================================

function updateDownstairsView() {

    if (
        gameState !== "downstairs"
    ) {

        downstairsViewLayer.style.display =
            "none";

        return;
    }


    downstairsViewLayer.style.display =
        "none";


    const normalizedYaw =
        Math.atan2(
            Math.sin(yaw),
            Math.cos(yaw)
        );


    // ------------------------------------------------------
    // CHOOSE THE ACTIVE ROOM VIEW
    // ------------------------------------------------------

    if (
        normalizedYaw > 0.72
    ) {

        showDownstairsImageView(
            "left"
        );

    } else if (
        normalizedYaw < -0.72
    ) {

        showDownstairsImageView(
            "right"
        );

    } else {

        showDownstairsImageView(
            "center"
        );
    }


    // ------------------------------------------------------
    // LOCAL PAN INSIDE EACH VIEW
    // ------------------------------------------------------

    let localYaw =
        normalizedYaw;


    if (
        currentDownstairsView === "left"
    ) {

        localYaw =
            normalizedYaw -
            1.05;

    } else if (
        currentDownstairsView === "right"
    ) {

        localYaw =
            normalizedYaw +
            1.05;
    }


    localYaw =
        THREE.MathUtils.clamp(
            localYaw,
            -0.65,
            0.65
        );


    const localPitch =
        THREE.MathUtils.clamp(
            pitch,
            -0.55,
            0.55
        );


    // ------------------------------------------------------
    // IMAGE PARALLAX
    // ------------------------------------------------------

    const panX =
        localYaw * -42;


    const panY =
        localPitch * 28;


    const scale =
        1.075;


    const activeImage =
        currentDownstairsView === "left"
            ? downstairsLeftView
            : currentDownstairsView === "right"
                ? downstairsRightView
                : downstairsCenterView;


    activeImage.style.transform =
        `translate(${panX}px, ${panY}px) scale(${scale})`;


    // Reset transforms on inactive images.

    if (
        activeImage !== downstairsCenterView
    ) {

        downstairsCenterView.style.transform =
            "translate(0px, 0px) scale(1.075)";
    }


    if (
        activeImage !== downstairsLeftView
    ) {

        downstairsLeftView.style.transform =
            "translate(0px, 0px) scale(1.075)";
    }


    if (
        activeImage !== downstairsRightView
    ) {

        downstairsRightView.style.transform =
            "translate(0px, 0px) scale(1.075)";
    }


    // ------------------------------------------------------
    // MOVING FLASHLIGHT
    // ------------------------------------------------------

    const flashlightX =
        THREE.MathUtils.clamp(
            50 -
            localYaw * 38,
            22,
            78
        );


    const flashlightY =
        THREE.MathUtils.clamp(
            53 +
            localPitch * 35,
            26,
            78
        );


    downstairsImageFlashlight.style.background =
        `
        radial-gradient(
            circle at ${flashlightX}% ${flashlightY}%,
            rgba(255, 244, 220, 0.24) 0%,
            rgba(255, 238, 205, 0.13) 12%,
            rgba(255, 228, 190, 0.055) 25%,
            rgba(255, 228, 190, 0) 42%
        )
        `;


    // ------------------------------------------------------
    // VIGNETTE FOLLOWS MORE SLOWLY
    // ------------------------------------------------------

    const vignetteX =
        THREE.MathUtils.clamp(
            50 -
            localYaw * 11,
            40,
            60
        );


    const vignetteY =
        THREE.MathUtils.clamp(
            52 +
            localPitch * 8,
            44,
            60
        );


    downstairsViewVignette.style.background =
        `
        radial-gradient(
            circle at ${vignetteX}% ${vignetteY}%,
            rgba(0, 0, 0, 0) 18%,
            rgba(0, 0, 0, 0.05) 43%,
            rgba(0, 0, 0, 0.56) 100%
        )
        `;
}

// ==========================================================
// TWO-FINGER CONTROLS
//
// 3D scenes  = look around
// Info pages = normal scrolling
// ==========================================================

window.addEventListener(
    "wheel",
    (event) => {

        const isThreeDScene =
            gameState === "downstairs" ||
            gameState === "upstairs" ||
            gameState === "thrillerCloset";


        // --------------------------------------------------
        // INFORMATION / RESEARCH PAGE
        // --------------------------------------------------

        if (!isThreeDScene) {

            // Do NOT call preventDefault().
            // Let the browser scroll normally.
            return;
        }


        // --------------------------------------------------
        // 3D GAME SCENE
        // --------------------------------------------------

        event.preventDefault();


        yaw -=
            event.deltaX * 0.0025;


        pitch -=
            event.deltaY * 0.0015;


        pitch =
            THREE.MathUtils.clamp(
                pitch,
                -1.15,
                1.15
            );


        camera.rotation.y =
            yaw;


        camera.rotation.x =
            pitch;

    },

    {
        passive: false
    }
);


// ==========================================================
// BAT DETECTION
// ==========================================================

const raycaster =
    new THREE.Raycaster();


const crosshairCenter =
    new THREE.Vector2(
        0,
        0
    );


function updateBatPrompt() {

    if (
        gameState !== "downstairs" ||
        hasBat
    ) {

        lookingAtBat =
            false;


        interactPrompt.style.display =
            "none";


        return;
    }


    scene.updateMatrixWorld(
        true
    );


    camera.updateMatrixWorld(
        true
    );


    raycaster.setFromCamera(
        crosshairCenter,
        camera
    );


    const hits =
        raycaster.intersectObject(
            batHitbox,
            false
        );


    lookingAtBat =
        hits.length > 0;


    interactPrompt.style.display =
        lookingAtBat
            ? "block"
            : "none";
}


// ==========================================================
// RELIABLE TAKE BAT
// ==========================================================

renderer.domElement.addEventListener(
    "pointerdown",
    () => {

        if (
            gameState !== "downstairs" ||
            hasBat ||
            !lookingAtBat
        ) {

            return;
        }


        // Bright click response.
        interactPrompt.style.color =
            "white";


        interactPrompt.style.background =
            "#950000";


        interactPrompt.style.textShadow =
            "0 0 10px white, " +
            "0 0 22px red";


        interactPrompt.style.boxShadow =
            "0 0 18px red, " +
            "0 0 38px red";


        interactPrompt.style.transform =
            "translateX(-50%) scale(0.96)";


        // Record the player's choice.
        hasBat =
            true;


        // Remove bat from scene.
        downstairs.remove(
            bat
        );


        downstairs.remove(
            batHitbox
        );


        // Player chose confrontation,
        // so the Hide route disappears.
        hideChoice.style.display =
            "none";


        // Remaining choice becomes the next action.
        batChoice.textContent =
            "HEAD UPSTAIRS";


        window.setTimeout(
            () => {

                interactPrompt.style.display =
                    "none";


                interactPrompt.style.color =
                    "#ff5555";


                interactPrompt.style.background =
                    "rgba(8,0,0,0.92)";


                interactPrompt.style.transform =
                    "translateX(-50%) scale(1)";


                showStatus(
                    "BAT ACQUIRED",
                    2500
                );

            },
            120
        );
    }
);


// ==========================================================
// CHUNK-1 PLACEHOLDER BUTTONS
// ==========================================================

batChoice.addEventListener(
    "click",
    handleHeadUpstairs
);




// ==========================================================
// DEVELOPMENT RESET
// ==========================================================

window.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key.toLowerCase()
            !== "r"
        ) {

            return;
        }


        if (hasBat) {

            hasBat =
                false;


            downstairs.add(
                bat
            );


            downstairs.add(
                batHitbox
            );
        }
// Invisible interaction targets must never cast shadows.
batHitbox.castShadow = false;
batHitbox.receiveShadow = false;

        gameState =
            "downstairs";
downstairs.visible = true;
upstairs.visible = false;

doorPrompt.style.display = "none";

        camera.position.set(
            0,
            1.7,
            5
        );


        yaw = 0;
        pitch = 0;


        camera.rotation.y =
            0;


        camera.rotation.x =
            0;


        intro.style.display =
            "block";


        choices.style.display =
            "flex";


        hideChoice.style.display =
            "block";


        batChoice.textContent =
            "GRAB BAT & HEAD UPSTAIRS";


        showStatus(
            "SCENE RESET",
            1800
        );
    }
);


// ==========================================================
// RESIZE
// ==========================================================

window.addEventListener(
    "resize",
    () => {

        camera.aspect =
            window.innerWidth /
            window.innerHeight;


        camera.updateProjectionMatrix();


        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );
    }
);


// ==========================================================
// CHUNK 2: UPSTAIRS SLASHER ROUTE
// ==========================================================


// ==========================================================
// UPSTAIRS MATERIALS
// ==========================================================

const upstairsWallMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x443832,
        roughness: 1
    });

const upstairsFloorMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x1d110b,
        roughness: 0.8
    });

const upstairsWoodMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x21130d,
        roughness: 0.88
    });


// ==========================================================
// UPSTAIRS GROUP
// ==========================================================

const upstairs =
    new THREE.Group();

scene.add(upstairs);

upstairs.visible = false;


// ==========================================================
// HALLWAY
// ==========================================================

// Floor
addBox(
    upstairs,
    5.5, 0.2, 20,
    upstairsFloorMaterial,
    0, -0.1, -8
);


// Left wall
addBox(
    upstairs,
    0.2, 4, 20,
    upstairsWallMaterial,
    -2.75, 2, -8
);


// Right wall starts farther down.
// This leaves an opening for the stairwell.
addBox(
    upstairs,
    0.2, 4, 16,
    upstairsWallMaterial,
    2.75, 2, -10
);


// Ceiling
addBox(
    upstairs,
    5.5, 0.2, 20,
    upstairsWallMaterial,
    0, 4, -8
);


// End wall
addBox(
    upstairs,
    5.5, 4, 0.2,
    upstairsWallMaterial,
    0, 2, -18
);


// ==========================================================
// FAR DOOR
// ==========================================================

const farDoor =
    addBox(
        upstairs,
        2.1, 3, 0.18,
        upstairsWoodMaterial,
        0, 1.5, -17.85
    );


// Doorknob
const farDoorKnob =
    new THREE.Mesh(
        new THREE.SphereGeometry(
            0.08,
            16,
            16
        ),
        new THREE.MeshStandardMaterial({
            color: 0x9a7849,
            metalness: 0.7,
            roughness: 0.3
        })
    );

farDoorKnob.position.set(
    0.72,
    1.45,
    -17.72
);

upstairs.add(farDoorKnob);


// ==========================================================
// WARM LIGHT UNDER DOOR
// ==========================================================

addBox(
    upstairs,
    1.85, 0.035, 0.12,
    new THREE.MeshBasicMaterial({
        color: 0xffa75a
    }),
    0, 0.06, -17.7
);


const farDoorGlow =
    new THREE.PointLight(
        0xff9840,
        9,
        6
    );

farDoorGlow.position.set(
    0,
    0.3,
    -17
);

upstairs.add(farDoorGlow);


// ==========================================================
// SIDE DOORS
// ==========================================================

const sideDoorMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x2b1d17,
        roughness: 0.95
    });


for (
    const doorZ
    of [-5, -9, -13]
) {

    const leftDoor =
        new THREE.Mesh(
            new THREE.BoxGeometry(
                0.15,
                2.8,
                1.5
            ),
            sideDoorMaterial
        );

    leftDoor.position.set(
        -2.65,
        1.4,
        doorZ
    );

    upstairs.add(leftDoor);


    const rightDoor =
        leftDoor.clone();

    rightDoor.position.set(
        2.65,
        1.4,
        doorZ - 1.2
    );

    upstairs.add(rightDoor);
}


// ==========================================================
// CONSOLE TABLE
// ==========================================================

addBox(
    upstairs,
    1.8, 0.15, 0.7,
    upstairsWoodMaterial,
    -1.7, 0.9, -5
);


addBox(
    upstairs,
    0.12, 0.9, 0.12,
    upstairsWoodMaterial,
    -2.4, 0.45, -5.2
);


addBox(
    upstairs,
    0.12, 0.9, 0.12,
    upstairsWoodMaterial,
    -1, 0.45, -5.2
);


// Picture above console
addBox(
    upstairs,
    1.6, 1.2, 0.08,
    new THREE.MeshStandardMaterial({
        color: 0x15100d,
        roughness: 0.7
    }),
    -2.63, 2.1, -5
);


// ==========================================================
// STAIRCASE OPENING ON RIGHT
// ==========================================================

// Small top landing.
addBox(
    upstairs,
    1.7, 0.2, 4.1,
    upstairsFloorMaterial,
    1.85, -0.1, 0.5
);


const upperStepCount = 12;
const upperStepRun = 0.58;
const upperStepDrop = 0.235;


for (
    let index = 0;
    index < upperStepCount;
    index++
) {

    addBox(
        upstairs,
        0.62,
        0.25,
        3.2,
        stairMaterial,

        2.8 +
        index * upperStepRun,

        -0.12 -
        index * upperStepDrop,

        0.5
    );
}


// ==========================================================
// NEWEL POST + RAILING
// ==========================================================

addBox(
    upstairs,
    0.5, 2.05, 0.5,
    upstairsWoodMaterial,
    2.45, 0.95, 2.05
);


addBox(
    upstairs,
    0.75, 0.16, 0.75,
    upstairsWoodMaterial,
    2.45, 2.05, 2.05
);


const upperHandrail =
    new THREE.Mesh(
        new THREE.BoxGeometry(
            7.2,
            0.18,
            0.18
        ),
        upstairsWoodMaterial
    );

upperHandrail.position.set(
    6.15,
    -0.15,
    2.05
);

upperHandrail.rotation.z =
    -0.38;

upstairs.add(upperHandrail);


for (
    let index = 0;
    index < 12;
    index++
) {

    addBox(
        upstairs,
        0.09,
        1.3,
        0.09,
        upstairsWoodMaterial,

        2.9 +
        index * upperStepRun,

        0.4 -
        index * upperStepDrop,

        2.05
    );
}


// ==========================================================
// LOWER LANDING + UMBRELLA HOLDER
// ==========================================================

const lowerLandingX =
    2.8 +
    upperStepCount *
    upperStepRun;

const lowerLandingY =
    -0.12 -
    upperStepCount *
    upperStepDrop;


// Lower floor
addBox(
    upstairs,
    5.4, 0.2, 4.4,
    upstairsFloorMaterial,
    lowerLandingX + 2.2,
    lowerLandingY,
    0.5
);


// Lower far wall
addBox(
    upstairs,
    0.2, 4.2, 5.8,
    upstairsWallMaterial,
    lowerLandingX + 4.9,
    lowerLandingY + 1.5,
    0.5
);


// Umbrella bin
const lowerUmbrellaBin =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.36,
            0.3,
            1.1,
            20
        ),
        new THREE.MeshStandardMaterial({
            color: 0x4a423b,
            roughness: 0.55
        })
    );

lowerUmbrellaBin.position.set(
    lowerLandingX + 0.8,
    lowerLandingY + 0.55,
    1.45
);

upstairs.add(lowerUmbrellaBin);


// Umbrellas
for (
    let index = 0;
    index < 4;
    index++
) {

    const lowerUmbrella =
        new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.04,
                0.04,
                1.45,
                10
            ),
            upstairsWoodMaterial
        );

    lowerUmbrella.position.set(
        lowerLandingX +
        0.62 +
        index * 0.13,

        lowerLandingY +
        1.16,

        1.4 +
        (index % 2) * 0.1
    );

    lowerUmbrella.rotation.z =
        -0.22 +
        index * 0.13;

    upstairs.add(lowerUmbrella);
}


// Slight warm visibility downstairs
const lowerLandingGlow =
    new THREE.PointLight(
        0xffc99b,
        4,
        8
    );

lowerLandingGlow.position.set(
    lowerLandingX + 0.8,
    lowerLandingY + 1.4,
    1
);

upstairs.add(lowerLandingGlow);

// ==========================================================
// UPSTAIRS HALLWAY VISUAL POLISH
// VISUAL ONLY - DOES NOT CHANGE DOOR INTERACTION
// ==========================================================

const hallwayDetails =
    new THREE.Group();

upstairs.add(
    hallwayDetails
);


// ==========================================================
// POLISH MATERIALS
// ==========================================================

const hallwayTrimMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x8f8277,
        roughness: 0.92
    });


const hallwayDoorMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x302019,
        roughness: 0.88
    });


const hallwayWoodMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x321c11,
        roughness: 0.82
    });


const hallwayFloorPlankA =
    new THREE.MeshStandardMaterial({
        color: 0x29170e,
        roughness: 0.86
    });


const hallwayFloorPlankB =
    new THREE.MeshStandardMaterial({
        color: 0x352015,
        roughness: 0.84
    });


const hallwayMetal =
    new THREE.MeshStandardMaterial({
        color: 0x75624b,
        metalness: 0.55,
        roughness: 0.38
    });


// ==========================================================
// WOOD FLOOR DETAIL
// ==========================================================

// Thin boards sit just above your existing upstairs floor.
// They don't alter the walking/camera logic.

for (
    let boardIndex = 0;
    boardIndex < 8;
    boardIndex++
) {

    addBox(
        hallwayDetails,

        0.62,
        0.018,
        19.3,

        boardIndex % 2 === 0
            ? hallwayFloorPlankA
            : hallwayFloorPlankB,

        -2.17 +
        boardIndex * 0.62,

        0.015,

        -8
    );
}


// Floor seams.

const hallwayFloorSeam =
    new THREE.MeshBasicMaterial({
        color: 0x130b07
    });


for (
    let seamIndex = 0;
    seamIndex < 7;
    seamIndex++
) {

    addBox(
        hallwayDetails,

        0.012,
        0.008,
        19.2,

        hallwayFloorSeam,

        -1.86 +
        seamIndex * 0.62,

        0.029,

        -8
    );
}


// ==========================================================
// BASEBOARDS
// ==========================================================

// Left.

addBox(
    hallwayDetails,

    0.13,
    0.18,
    19.4,

    hallwayTrimMaterial,

    -2.62,
    0.09,
    -8
);


// Right.

// Starts farther down so we don't visually block
// the stairwell opening near the beginning.

addBox(
    hallwayDetails,

    0.13,
    0.18,
    15.6,

    hallwayTrimMaterial,

    2.62,
    0.09,
    -10
);


// End wall.

addBox(
    hallwayDetails,

    5.15,
    0.18,
    0.12,

    hallwayTrimMaterial,

    0,
    0.09,
    -17.86
);


// ==========================================================
// SIDE DOOR TRIM
// ==========================================================

// These correspond loosely to your existing side-door
// positions but only add architectural trim.

const hallwaySideDoorData = [
    { x: -2.57, z: -5.0 },
    { x:  2.57, z: -6.2 },
    { x: -2.57, z: -9.0 },
    { x:  2.57, z: -10.2 },
    { x: -2.57, z: -13.0 },
    { x:  2.57, z: -14.2 }
];


for (
    const doorInfo
    of hallwaySideDoorData
) {

    // Doors themselves are mounted along side walls,
    // so their visible width runs along Z.

    addBox(
        hallwayDetails,
        0.12,
        2.8,
        1.42,
        hallwayDoorMaterial,
        doorInfo.x,
        1.4,
        doorInfo.z
    );


    // Vertical frame pieces.

    for (
        const zOffset
        of [-0.78, 0.78]
    ) {

        addBox(
            hallwayDetails,
            0.15,
            3.02,
            0.10,
            hallwayTrimMaterial,
            doorInfo.x +
            (
                doorInfo.x < 0
                    ? 0.08
                    : -0.08
            ),
            1.51,
            doorInfo.z + zOffset
        );
    }


    // Top piece.

    addBox(
        hallwayDetails,
        0.15,
        0.12,
        1.66,
        hallwayTrimMaterial,
        doorInfo.x +
        (
            doorInfo.x < 0
                ? 0.08
                : -0.08
        ),
        2.98,
        doorInfo.z
    );


    // Doorknob.

    const knob =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.065,
                12,
                12
            ),
            hallwayMetal
        );


    knob.position.set(
        doorInfo.x +
        (
            doorInfo.x < 0
                ? 0.12
                : -0.12
        ),
        1.35,
        doorInfo.z + 0.48
    );


    hallwayDetails.add(
        knob
    );
}


// ==========================================================
// FAR DOOR FRAME
// ==========================================================

// Keep your existing farDoor.
// We're just framing it.

addBox(
    hallwayDetails,
    0.15,
    3.2,
    0.18,
    hallwayTrimMaterial,
    -1.15,
    1.6,
    -17.72
);


addBox(
    hallwayDetails,
    0.15,
    3.2,
    0.18,
    hallwayTrimMaterial,
    1.15,
    1.6,
    -17.72
);


addBox(
    hallwayDetails,
    2.45,
    0.15,
    0.18,
    hallwayTrimMaterial,
    0,
    3.12,
    -17.72
);


// Four subtle inset panels on the far door.

const farDoorPanelMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x251711,
        roughness: 0.92
    });


for (
    const panelX
    of [-0.48, 0.48]
) {

    for (
        const panelY
        of [0.92, 2.05]
    ) {

        addBox(
            hallwayDetails,
            0.72,
            0.74,
            0.025,
            farDoorPanelMaterial,
            panelX,
            panelY,
            -17.72
        );
    }
}


// ==========================================================
// CONSOLE TABLE POLISH
// ==========================================================

// Existing console can remain beneath this.
// This gives the top more depth and adds a lower shelf.

addBox(
    hallwayDetails,
    1.9,
    0.12,
    0.76,
    hallwayWoodMaterial,
    -1.68,
    0.92,
    -5
);


addBox(
    hallwayDetails,
    1.55,
    0.09,
    0.55,
    hallwayWoodMaterial,
    -1.68,
    0.34,
    -5
);


// Small drawer face.

addBox(
    hallwayDetails,
    1.35,
    0.26,
    0.035,
    downstairsMediumWood,
    -1.68,
    0.72,
    -4.6
);


// Drawer knob.

const hallwayDrawerKnob =
    new THREE.Mesh(
        new THREE.SphereGeometry(
            0.045,
            12,
            12
        ),
        hallwayMetal
    );


hallwayDrawerKnob.position.set(
    -1.68,
    0.72,
    -4.56
);


hallwayDetails.add(
    hallwayDrawerKnob
);


// ==========================================================
// CONSOLE TABLE DECOR
// ==========================================================

// Small lamp.

const hallwayLampStem =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.035,
            0.05,
            0.48,
            10
        ),
        hallwayMetal
    );


hallwayLampStem.position.set(
    -2.05,
    1.24,
    -5
);


hallwayDetails.add(
    hallwayLampStem
);


const hallwayLampShade =
    new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.18,
            0.29,
            0.34,
            16,
            1,
            true
        ),
        new THREE.MeshStandardMaterial({
            color: 0x887664,
            roughness: 1
        })
    );


hallwayLampShade.position.set(
    -2.05,
    1.62,
    -5
);


hallwayDetails.add(
    hallwayLampShade
);


// Small stack of books.

const hallwayBookColors = [
    0x58382d,
    0x303942,
    0x6f5940
];


for (
    let bookIndex = 0;
    bookIndex < 3;
    bookIndex++
) {

    addBox(
        hallwayDetails,
        0.48,
        0.055,
        0.30,

        new THREE.MeshStandardMaterial({
            color:
                hallwayBookColors[
                    bookIndex
                ],
            roughness: 0.9
        }),

        -1.38,
        1.02 +
        bookIndex * 0.06,
        -5
    );
}


// ==========================================================
// WALL ART
// ==========================================================

// One frame on the left side farther down the corridor.
// Keep this simple to avoid another picture-placement saga. 😭

addBox(
    hallwayDetails,
    0.07,
    1.05,
    1.20,
    downstairsDarkWood,
    -2.57,
    2.35,
    -11.2
);


addBox(
    hallwayDetails,
    0.035,
    0.87,
    1.02,

    new THREE.MeshStandardMaterial({
        color: 0x625c54,
        roughness: 1
    }),

    -2.52,
    2.35,
    -11.2
);


// ==========================================================
// FAR-DOOR LIGHT LEAK
// ==========================================================

// Replace the harsh flat look with a wider,
 // subtle warm pool near the door.

const hallwayDoorGlow =
    new THREE.PointLight(
        0xff8a45,
        2.4,
        5.5
    );


hallwayDoorGlow.position.set(
    0,
    0.28,
    -17
);


hallwayDetails.add(
    hallwayDoorGlow
);


// A second dimmer glow slightly higher creates
// depth around the doorway rather than only the floor.

const hallwayDoorBounce =
    new THREE.PointLight(
        0xb95e32,
        0.7,
        4
    );


hallwayDoorBounce.position.set(
    0,
    1.65,
    -17.2
);


hallwayDetails.add(
    hallwayDoorBounce
);


// ==========================================================
// VERY SUBTLE MID-HALL FILL
// ==========================================================

// This is deliberately weak.
// The flashlight should remain the primary light source.

const hallwayFill =
    new THREE.PointLight(
        0x77695e,
        0.32,
        6
    );


hallwayFill.position.set(
    -1.4,
    2.25,
    -8.5
);


hallwayDetails.add(
    hallwayFill
);


// ==========================================================
// SHADOWS
// ==========================================================

hallwayDetails.traverse(
    (object) => {

        if (object.isMesh) {

            object.castShadow =
                true;

            object.receiveShadow =
                true;
        }
    }
);


// Existing farDoor should also participate in shadows.

farDoor.castShadow =
    true;

farDoor.receiveShadow =
    true;
// ==========================================================
// INVESTIGATE DOOR PROMPT
// ==========================================================

// Same visual language as TAKE BAT.
// Crucially, pointerEvents remains NONE,
// so this prompt cannot block the 3D interaction.

const doorPrompt =
    document.createElement("div");


doorPrompt.textContent =
    "INVESTIGATE DOOR";


doorPrompt.style.position =
    "fixed";

doorPrompt.style.left =
    "50%";

doorPrompt.style.bottom =
    "105px";

doorPrompt.style.transform =
    "translateX(-50%)";

doorPrompt.style.zIndex =
    "110";

doorPrompt.style.padding =
    "11px 18px";

doorPrompt.style.color =
    "#ff5555";

doorPrompt.style.background =
    "rgba(8,0,0,0.92)";

doorPrompt.style.border =
    "1px solid #ff3333";

doorPrompt.style.borderRadius =
    "4px";

doorPrompt.style.fontFamily =
    "Arial, sans-serif";

doorPrompt.style.fontWeight =
    "bold";

doorPrompt.style.letterSpacing =
    "1px";

doorPrompt.style.textShadow =
    "0 0 7px red, 0 0 14px red";

doorPrompt.style.boxShadow =
    "0 0 11px red, " +
    "0 0 24px rgba(255,0,0,0.65)";


// SAME PULSING ANIMATION USED BY TAKE BAT.
doorPrompt.style.animation =
    "horrorPromptPulse 1.15s ease-in-out infinite";


// Never intercept clicks.
doorPrompt.style.pointerEvents =
    "none";


doorPrompt.style.display =
    "none";


document.body.appendChild(
    doorPrompt
);


// ==========================================================
// INVISIBLE DOOR TARGET
// ==========================================================

const farDoorHitbox =
    new THREE.Mesh(
        new THREE.BoxGeometry(
            4,
            4.5,
            2
        ),
        new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide
        })
    );


farDoorHitbox.position.set(
    0,
    1.5,
    -17.4
);


upstairs.add(
    farDoorHitbox
);


let lookingAtEndDoor = false;


// ==========================================================
// UPDATE DOOR PROMPT
// ==========================================================

function updateDoorPrompt() {

    if (
        gameState !== "upstairs"
    ) {

        lookingAtEndDoor = false;

        doorPrompt.style.display =
            "none";

        return;
    }


    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);


    raycaster.setFromCamera(
    crosshairCenter,
    camera
);



    const hits =
        raycaster.intersectObject(
            farDoorHitbox,
            false
        );


    lookingAtEndDoor =
        hits.length > 0;


    doorPrompt.style.display =
        lookingAtEndDoor
            ? "block"
            : "none";
}


// ==========================================================
// CAMERA HELPER
// ==========================================================

function setCameraPosition(
    x,
    y,
    z,
    newYaw,
    newPitch
) {

    camera.position.set(
        x,
        y,
        z
    );

    yaw = newYaw;
    pitch = newPitch;

    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    camera.updateMatrixWorld(true);
}


// ==========================================================
// SHOW UPSTAIRS
// ==========================================================

function showUpstairs() {

    gameState = "upstairs";

    downstairs.visible = false;
    upstairs.visible = true;

    setCameraPosition(
        0,
        1.65,
        1,
        0,
        0
    );

    intro.style.display = "none";
    choices.style.display = "none";

    interactPrompt.style.display =
        "none";


    showStatus(
        "THE HALLWAY IS SILENT.",
        5000
    );
}


// ==========================================================
// HEAD UPSTAIRS
// ==========================================================

// Chunk 1 currently has a placeholder handler.
//
// Instead of trying to stack another click handler,
// replace the placeholder batChoice section in Chunk 1
// with THIS exact handler:

function handleHeadUpstairs() {

    if (!hasBat) {

        showStatus(
            "LOOK AT THE BAT BESIDE THE STAIRS.",
            3000
        );

        return;
    }


    fadeToBlack(
        () => {
            showUpstairs();
        }
    );
}


// ==========================================================
// INVESTIGATE DOOR — CHUNK 2 PLACEHOLDER
// ==========================================================

// Chunk 3 will replace this with:
// fade -> Slasher analysis.
//
// For now it proves the interaction works immediately.

renderer.domElement.addEventListener(
    "pointerdown",
    () => {

        if (
            gameState !== "upstairs" ||
            !lookingAtEndDoor
        ) {

            return;
        }


        // Bright click response.
        doorPrompt.style.color =
            "white";

        doorPrompt.style.background =
            "#950000";

        doorPrompt.style.textShadow =
            "0 0 10px white, " +
            "0 0 22px red";

        doorPrompt.style.boxShadow =
            "0 0 18px red, " +
            "0 0 38px red";


        gameState =
    "slasherAnalysis";


doorPrompt.style.display =
    "none";


fadeToBlack(
    () => {

        intro.style.display =
            "none";

        choices.style.display =
            "none";

        interactPrompt.style.display =
            "none";

        // Show the Choice Logged screen.
        slasherAnalysis.style.display =
            "flex";
    }
);
    }
);
// ==========================================================
// CHUNK 3: SLASHER ANALYSIS SCREEN
// ==========================================================

const slasherAnalysis =
    document.createElement("div");


slasherAnalysis.style.position =
    "fixed";

slasherAnalysis.style.inset =
    "0";

slasherAnalysis.style.zIndex =
    "600";

slasherAnalysis.style.display =
    "none";

slasherAnalysis.style.alignItems =
    "center";

slasherAnalysis.style.justifyContent =
    "center";

slasherAnalysis.style.padding =
    "40px";

slasherAnalysis.style.background =
    "#070707";

slasherAnalysis.style.color =
    "#eeeeee";

slasherAnalysis.style.fontFamily =
    "Arial, sans-serif";


slasherAnalysis.innerHTML = `

    <div style="
        width:min(760px, 90vw);
        max-height:85vh;
        overflow-y:auto;

        padding:34px;

        background:#101010;

        border-left:4px solid #ff3333;

        box-shadow:
            0 0 18px rgba(255,0,0,.25),
            0 0 50px rgba(0,0,0,.9);
    ">

        <div style="
            color:#ff5555;
            font-size:14px;
            font-weight:bold;
            letter-spacing:3px;

            text-shadow:
                0 0 8px red;

            margin-bottom:8px;
        ">
            CHOICE LOGGED
        </div>


        <h1 style="
            margin:0 0 26px;

            color:white;

            font-size:30px;
            letter-spacing:1px;
        ">
            GRAB BAT &amp; INVESTIGATE
        </h1>


        <div style="
            padding:18px 0;

            border-top:1px solid #333;
            border-bottom:1px solid #333;

            line-height:2;

            margin-bottom:25px;
        ">

           <div
    style="
        display:grid;
        grid-template-columns:repeat(2, minmax(0, 1fr));
        gap:24px 40px;
        padding:28px 0;
        margin:24px 0;
        border-top:1px solid rgba(255,255,255,0.10);
        border-bottom:1px solid rgba(255,255,255,0.10);
    "
>

    <div>
        <div
            style="
                color:#ff5555;
                font-size:0.78rem;
                font-weight:900;
                letter-spacing:0.10em;
                margin-bottom:7px;
            "
        >
            RESPONSE TYPE
        </div>

        <div
            style="
                color:#ffffff;
                font-size:1.05rem;
            "
        >
            CONFRONT
        </div>
    </div>


    <div>
        <div
            style="
                color:#ff5555;
                font-size:0.78rem;
                font-weight:900;
                letter-spacing:0.10em;
                margin-bottom:7px;
            "
        >
            PRIMARY SYSTEM
        </div>

        <div
            style="
                color:#ffffff;
                font-size:1.05rem;
            "
        >
            FIGHT OR FLIGHT
        </div>
    </div>


    <div>
        <div
            style="
                color:#ff5555;
                font-size:0.78rem;
                font-weight:900;
                letter-spacing:0.10em;
                margin-bottom:7px;
            "
        >
            BRAIN REGION
        </div>

        <div
            style="
                color:#ffffff;
                font-size:1.05rem;
            "
        >
            AMYGDALA
        </div>
    </div>


    <div>
        <div
            style="
                color:#ff5555;
                font-size:0.78rem;
                font-weight:900;
                letter-spacing:0.10em;
                margin-bottom:7px;
            "
        >
            HEART RATE
        </div>

        <div
            style="
                color:#ff938e;
                font-size:1.05rem;
                text-shadow:0 0 7px rgba(255,0,0,0.55);
            "
        >
            ↑ ELEVATED
        </div>
    </div>

</div>


        <p style="
            color:#dddddd;

            font-size:17px;

            line-height:1.7;
        ">
            You grabbed the bat and headed toward the threat
            instead of waiting for more information.
        </p>


        <p style="
            color:#dddddd;

            font-size:17px;

            line-height:1.7;
        ">
            Your body's threat-response systems prepared you
            to react. Attention narrowed toward the possible
            danger as your body prepared for action.
        </p>


        <div style="
            margin-top:32px;
            padding-top:25px;

            border-top:1px solid #333;

            text-align:center;
        ">

            <div style="
                color:#ff4848;

                font-size:23px;

                font-weight:bold;

                letter-spacing:3px;

                text-shadow:
                    0 0 8px red,
                    0 0 18px rgba(255,0,0,.7);
            ">
                WELCOME TO THE SLASHER BRAIN
            </div>


            <button
                id="continueSlasher"
                type="button"

                style="
                    margin-top:26px;

                    padding:14px 28px;

                    color:#ff5555;

                    background:#120000;

                    border:1px solid #ff3333;

                    border-radius:4px;

                    font-size:15px;

                    font-weight:bold;

                    letter-spacing:1px;

                    cursor:pointer;
                "
            >
                CONTINUE
            </button>

        </div>

    </div>

`;


document.body.appendChild(
    slasherAnalysis
);


const continueSlasher =
    document.getElementById(
        "continueSlasher"
    );


// Give CONTINUE the same hover/click
// glow as your other real buttons.
applyButtonGlow(
    continueSlasher
);

// ==========================================================
// RELIABLE PULSING CHOICE BUTTONS
// ==========================================================

function addChoicePulse(
    button,
    delay = 0
) {

    return button.animate(
        [
            {
                transform: "scale(1)",
                color: "#ff6862",
                boxShadow:
                    "0 0 8px rgba(255,0,0,0.55), " +
                    "0 0 18px rgba(255,0,0,0.22)"
            },

            {
                transform: "scale(1.035)",
                color: "#ffffff",
                boxShadow:
                    "0 0 16px #ff0000, " +
                    "0 0 34px rgba(255,0,0,0.72)"
            },

            {
                transform: "scale(1)",
                color: "#ff6862",
                boxShadow:
                    "0 0 8px rgba(255,0,0,0.55), " +
                    "0 0 18px rgba(255,0,0,0.22)"
            }
        ],

        {
            duration: 1400,
            iterations: Infinity,
            easing: "ease-in-out",
            delay
        }
    );
}


const batChoicePulse =
    addChoicePulse(
        batChoice,
        0
    );


const hideChoicePulse =
    addChoicePulse(
        hideChoice,
        250
    );
// ==========================================================
// OPEN SLASHER RESEARCH
// ==========================================================

continueSlasher.addEventListener(
    "click",
    () => {

        fadeToBlack(
            () => {

                slasherAnalysis.style.display =
                    "none";

                slasherResearchPage.style.display =
                    "block";

                slasherResearchPage.scrollTop =
                    0;

                gameState =
                    "slasherResearch";
            }
        );

    }
);
// ==========================================================
// SLASHER BRAIN RESEARCH PAGE
// ==========================================================

const slasherResearchPage =
    document.createElement("section");


slasherResearchPage.setAttribute(
    "aria-label",
    "Slasher Brain research"
);


slasherResearchPage.style.position =
    "fixed";

slasherResearchPage.style.inset =
    "0";

slasherResearchPage.style.zIndex =
    "650";

slasherResearchPage.style.display =
    "none";

slasherResearchPage.style.overflowY =
    "auto";

slasherResearchPage.style.padding =
    "clamp(24px, 5vw, 70px)";

slasherResearchPage.style.background =
    "linear-gradient(180deg, #210504 0%, #5f100c 45%, #260504 100%)";

slasherResearchPage.style.color =
    "#f8eeee";

slasherResearchPage.style.fontFamily =
    "Arial, Helvetica, sans-serif";


slasherResearchPage.innerHTML = `

    <style>

        .slasher-page-content {
            width: min(1120px, 100%);
            margin: 0 auto;
        }


        .slasher-page-kicker {
            margin-bottom: 10px;

            color: #ff7770;

            font-size: 0.82rem;
            font-weight: 800;

            letter-spacing: 0.22em;

            text-transform: uppercase;
        }


        .slasher-page-title {
            max-width: 900px;

            margin: 0 0 18px;

            color: #ffffff;

            font-size:
                clamp(2rem, 5vw, 4.5rem);

            line-height: 0.98;

            text-transform: uppercase;

            text-shadow:
                0 0 12px rgba(255, 0, 0, 0.7),
                0 8px 30px rgba(0, 0, 0, 0.8);
        }


        .slasher-page-intro {
            max-width: 850px;

            margin: 0 0 52px;

            color: #f3d9d7;

            font-size: 1.08rem;
            line-height: 1.75;
        }


        .slasher-section {
            padding: 38px 0;

            border-top:
                1px solid rgba(255, 190, 185, 0.22);
        }


        .slasher-section-grid {
            display: grid;

            grid-template-columns:
                minmax(0, 1.15fr)
                minmax(300px, 0.85fr);

            gap: 42px;

            align-items: center;
        }


        .slasher-section-grid.reverse {
            grid-template-columns:
                minmax(280px, 0.75fr)
                minmax(0, 1.25fr);
        }


        .slasher-section-number {
            margin-bottom: 10px;

            color: #ff6a62;

            font-size: 0.8rem;
            font-weight: 800;

            letter-spacing: 0.2em;
        }


        .slasher-section h2 {
            margin: 0 0 18px;

            color: #ffffff;

            font-size:
                clamp(1.45rem, 3vw, 2.25rem);

            line-height: 1.15;
        }


        .slasher-section p {
            margin: 0 0 16px;

            color: #f4dddd;

            font-size: 1.04rem;
            line-height: 1.78;
        }


        .slasher-source-link {
            color: #ffd0cc;

            font-weight: 700;

            text-decoration: underline;
            text-decoration-color: #ff665d;
            text-underline-offset: 4px;
        }


        .slasher-source-link:hover,
        .slasher-source-link:focus-visible {
            color: #ffffff;

            text-shadow:
                0 0 8px #ff332a;

            outline:
                3px solid #ffffff;

            outline-offset:
                3px;
        }


        .slasher-media {
            padding: 12px;

            background:
                rgba(3, 0, 0, 0.65);

            border:
                1px solid rgba(255, 92, 82, 0.45);

            box-shadow:
                0 0 22px rgba(255, 0, 0, 0.18),
                0 18px 45px rgba(0, 0, 0, 0.45);
        }


        .slasher-media iframe {
            display: block;

            width: 100%;

            border: 0;
        }


        .slasher-video iframe {
            height: auto;

            aspect-ratio: 16 / 9;
        }


        .slasher-gif iframe {
            min-height: 440px;
        }


        .slasher-media-description {
            margin: 14px 4px 0;

            padding: 13px 15px;

            color: #e7d2d0;

            background:
                rgba(0, 0, 0, 0.32);

            border-left:
                3px solid #9c3d37;

            font-size: 0.9rem;
            line-height: 1.6;
        }


        .slasher-media-description strong {
            color: #ffffff;
        }


        .slasher-media-caption {
            margin: 12px 4px 0;

            color: #f2c9c6;

            font-size: 0.9rem;
            font-style: italic;
            line-height: 1.5;
        }


        .slasher-summary {
            margin-top: 35px;

            padding: 30px;

            background:
                rgba(8, 0, 0, 0.55);

            border-left:
                4px solid #ff4138;
        }


        .slasher-summary h2 {
            margin: 0 0 12px;

            color: #ff746d;
        }


        .slasher-summary p {
            margin: 0 0 15px;

            color: #f5dddd;

            line-height: 1.75;
        }


        .slasher-summary p:last-child {
            margin-bottom: 0;
        }


        .slasher-other-route {
            margin: 55px 0 25px;

            text-align: center;
        }


        #tryThrillerRoute {
            width: min(760px, 100%);

            padding: 17px 25px;

            color: #ff5f58;

            background: #100000;

            border:
                2px solid #ff3e36;

            border-radius: 5px;

            font-size: 1rem;
            font-weight: 800;

            letter-spacing: 0.08em;

            cursor: pointer;

            text-shadow:
                0 0 8px red;

            box-shadow:
                0 0 12px rgba(255, 0, 0, 0.65),
                0 0 28px rgba(255, 0, 0, 0.28);

            transition:
                color 0.15s ease,
                background 0.15s ease,
                box-shadow 0.15s ease,
                transform 0.15s ease;
        }


        #tryThrillerRoute:hover,
        #tryThrillerRoute:focus-visible {
            color: #ffffff;

            background: #710000;

            box-shadow:
                0 0 16px red,
                0 0 38px rgba(255, 0, 0, 0.8);

            transform:
                translateY(-2px);

            outline:
                3px solid #ffffff;

            outline-offset:
                4px;
        }


        #tryThrillerRoute:active {
            background: #a00000;

            transform:
                scale(0.98);
        }


        .visually-hidden-description {
            position: absolute;

            width: 1px;
            height: 1px;

            overflow: hidden;

            clip:
                rect(0 0 0 0);

            clip-path:
                inset(50%);

            white-space: nowrap;
        }


        @media (max-width: 800px) {

            .slasher-section-grid,
            .slasher-section-grid.reverse {
                grid-template-columns:
                    1fr;
            }


            .slasher-section-grid.reverse .slasher-media {
                order: 2;
            }


            .slasher-section-grid.reverse .slasher-copy {
                order: 1;
            }


            .slasher-gif iframe {
                min-height: 360px;
            }

        }

    </style>


    <main class="slasher-page-content">


        <div class="slasher-page-kicker">
            Slasher Brain Research File
        </div>


        <h1 class="slasher-page-title">
            Why Slashers Trigger Instant Adrenaline Rushes
        </h1>


        <p class="slasher-page-intro">

            Unlike slow-burn suspense films, slashers such as
            <em>Scream</em> and <em>Halloween</em> often rely on
            loud audio stingers, sudden movement, visible danger,
            and fast confrontation.

            These techniques place the audience's threat-response
            systems under immediate pressure and reduce the time
            available to interpret what is happening.

        </p>


        <!-- ================================================= -->
        <!-- FILE 01                                           -->
        <!-- ================================================= -->


        <section class="slasher-section">


            <div class="slasher-section-grid">


                <div class="slasher-copy">


                    <div class="slasher-section-number">
                        FILE 01
                    </div>


                    <h2>
                        Sensation Seeking and Sound Design
                    </h2>


                    <p>

                        Horror films can use startling sounds,
                        sudden movement, and visible threats to
                        produce immediate physiological arousal.

                        Martin's review of horror-film research
                        explains that part of horror's appeal may
                        come from experiencing intense fear within
                        a controlled and physically safe situation
                        (Martin, 2019).

                    </p>


                    <p>

                        In slasher films, sharp audio stingers and
                        abrupt visual changes compress the viewer's
                        reaction time.

                        The body may respond before the viewer has
                        fully interpreted the threat, which helps
                        the scare feel sudden even when the audience
                        expects something frightening to happen.

                    </p>


                    <p>

                        <a
                            class="slasher-source-link"
                            href="https://doi.org/10.3389/fpsyg.2019.02298"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Read Martin's review of psychological
                            responses to horror films
                        </a>.

                    </p>


                    

                </div>


                <div class="slasher-media slasher-video">


                    <iframe
                        src="https://www.youtube.com/embed/TGkxKC2ziCI?si=3MludbP7sOcyCxSi"
                        title="Slasher film example demonstrating sudden movement and sharp audio cues"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerpolicy="strict-origin-when-cross-origin"
                        allowfullscreen
                    ></iframe>


                    <p class="slasher-media-description">
     
</p>


                    <p class="slasher-media-caption">

                        Notice how sharp audio stingers create an
                        immediate response, even when a scare is
                        expected. A visible threat can still create tension when framing,
    distance, and anticipation suggest that movement could
    happen at any moment.
</p>

                    </p>


                </div>


            </div>


        </section>


        <!-- ================================================= -->
        <!-- FILE 02                                           -->
        <!-- ================================================= -->


        <section class="slasher-section">


            <div class="slasher-section-number">
                FILE 02
            </div>


            <h2>
                Under Pressure: Predictive Processing
            </h2>


            <p>

                Horror repeatedly asks viewers to predict what is
                hidden, when danger will appear, and what will
                happen next.

                Miller, White, and Scrivner describe this
                experience through predictive processing, in
                which audiences continually form expectations
                and revise them when new information conflicts
                with those expectations (Miller et al., 2024).

            </p>


            <p>

                Slashers apply pressure to this predictive process
                by moving rapidly between anticipation and
                confrontation.

                A viewer may correctly predict that an attack is
                coming but still react strongly when its timing,
                location, sound, or direction violates the
                viewer's more specific expectations.

                Each surprise forces the viewer to update an
                understanding of the scene while the visible
                threat keeps the danger immediate.

            </p>


            <p>

                <a
                    class="slasher-source-link"
                    href="https://doi.org/10.1098/rstb.2022.0425"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Read Miller, White, and Scrivner's research
                    on prediction and horror
                </a>.

            </p>


        </section>


        <!-- ================================================= -->
        <!-- FILE 03                                           -->
        <!-- ================================================= -->


        <section class="slasher-section">


            <div class="slasher-section-grid reverse">


                <div class="slasher-media slasher-gif">


                    <iframe
                        src="https://giphy.com/embed/QBH4pcJAjGODC"
                        title="Looping scene from the 1978 Halloween film showing Michael Myers standing silently between white sheets hanging on a clothesline outdoors"
                        allowfullscreen
                    ></iframe>


                    <span class="visually-hidden-description">

                        A looping scene from the 1978 Halloween
                        film showing a masked figure standing
                        silently between white sheets hanging on
                        a clothesline outdoors.

                    </span>


                    <p class="slasher-media-description">

                        <strong>Visual description:</strong>

                        A distant masked figure stands between
                        white sheets hanging outdoors.

                        The figure remains clearly visible, but
                        the specific distance, framing, and the possibility of
                        movement sustain tension.

                    </p>


                    <p class="slasher-media-caption">

                        A visible threat can still create tension
                        when framing, distance, and anticipation
                        suggest that movement could happen at any
                        moment.

                        <a
                            class="slasher-source-link"
                            href="https://giphy.com/gifs/halloween-laurie-strode-1978-QBH4pcJAjGODC"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            View the original GIF on GIPHY
                        </a>.

                    </p>


                </div>


                <div class="slasher-copy">


                    <div class="slasher-section-number">
                        FILE 03
                    </div>


                    <h2>
                        Controlling Adrenaline and Catharsis
                    </h2>


                    <p>

                        Audience discussion also shows how viewers
                        describe these experiences in their own
                        words.

                        In an online discussion, horror fans
                        characterized frightening media as exciting,
                        controlled, and engaging despite the stress
                        it produces (u/akurtz6, 2024).

                    </p>


                    <p>

                        This discussion is not a scholarly study,
                        but it provides an example of how horror
                        audiences interpret their own reactions.

                        The comments reflect the larger idea that a
                        viewer can experience tension and arousal
                        while remaining aware that the danger is
                        fictional and physically safe.

                    </p>


                    <p>

                        In the slasher structure, the end of a chase
                        or immediate threat can produce a sharp
                        release of tension.

                        That shift from anticipation, to confrontation,
                        to temporary safety helps explain why the
                        intensity itself may become part of the
                        enjoyment.

                    </p>


                    <p>

                        <a
                            class="slasher-source-link"
                            href="https://www.reddit.com/r/horror/comments/1dal6ju/why_do_you_think_we_love_horror_so_much/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Read the referenced r/horror audience
                            discussion
                        </a>.

                    </p>


                </div>


            </div>


        </section>


        <!-- ================================================= -->
        <!-- SUMMARY                                           -->
        <!-- ================================================= -->


        <aside class="slasher-summary">


            <h2>
                What Your Choice Represented
            </h2>


            <p>

                Choosing the bat created a direct-confrontation
                path.

                The experience reduced the time available for
                reflection and directed attention toward a visible
                threat that demanded an immediate response.

            </p>


            <p>

                This route represents the Slasher Brain because
                its fear depends on compressed decision-making,
                startling sensory cues, prediction errors, and
                the release that follows an intense confrontation.

                The response is not better or worse than hiding.
                It demonstrates one way that horror can organize
                fear around action and immediacy.

            </p>


        </aside>


        <!-- ================================================= -->
        <!-- OTHER ROUTE                                       -->
        <!-- ================================================= -->


        <div class="slasher-other-route">


            <button
                id="tryThrillerRoute"
                type="button"
            >
                TRY THE OTHER CHOICE:
                HIDE IN THE DARK &amp; LISTEN CLOSELY
            </button>

<div
    style="
        margin:18px 0;
        text-align:center;
    "
>
    <button
        id="openStudentDataFromSlasher"
        type="button"
        style="
            width:min(760px, 100%);
            padding:15px 24px;
            color:#ff756e;
            background:#100000;
            border:1px solid #ff4b43;
            border-radius:5px;
            font-weight:800;
            letter-spacing:0.08em;
            cursor:pointer;
        "
    >
        CONTINUE TO STUDENT DATA
    </button>
</div>

        </div>


    </main>
`;


document.body.appendChild(
    slasherResearchPage
);


const tryThrillerRoute =
    document.getElementById(
        "tryThrillerRoute"
    );
    
    // ==========================================================
// TRY THE THRILLER ROUTE
// ==========================================================

// ==========================================================
// 3D THRILLER CLOSET
// ==========================================================


// ----------------------------------------------------------
// CLOSET MATERIALS
// ----------------------------------------------------------

const thrillerClosetWallMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x4a4038,
        roughness: 1
    });


const thrillerClosetFloorMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x211710,
        roughness: 0.9
    });


const thrillerClosetWoodMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x33231a,
        roughness: 0.88
    });


const thrillerClosetBoxMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x292827,
        roughness: 0.82
    });


const thrillerClosetLightCloth =
    new THREE.MeshStandardMaterial({
        color: 0x8e8579,
        roughness: 1
    });


const thrillerClosetDarkCloth =
    new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 1
    });


const thrillerClosetHamperMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x765030,
        roughness: 1
    });


// ----------------------------------------------------------
// CLOSET GROUP
// ----------------------------------------------------------

const thrillerClosetGroup =
    new THREE.Group();


scene.add(
    thrillerClosetGroup
);


// Start hidden.
thrillerClosetGroup.visible =
    false;


// ==========================================================
// CLOSET SHELL
//
// Camera will be crouched at:
// x = 0
// y = 1.15
// z = 2
//
// Negative Z is forward.
// ==========================================================


// Floor

addBox(
    thrillerClosetGroup,
    6,
    0.2,
    7,
    thrillerClosetFloorMaterial,
    0,
    -0.1,
    0
);


// Back wall

addBox(
    thrillerClosetGroup,
    6,
    3.5,
    0.2,
    thrillerClosetWallMaterial,
    0,
    1.75,
    -3.5
);


// Left wall

addBox(
    thrillerClosetGroup,
    0.2,
    3.5,
    7,
    thrillerClosetWallMaterial,
    -3,
    1.75,
    0
);


// Right wall

addBox(
    thrillerClosetGroup,
    0.2,
    3.5,
    7,
    thrillerClosetWallMaterial,
    3,
    1.75,
    0
);


// Ceiling

addBox(
    thrillerClosetGroup,
    6,
    0.2,
    7,
    thrillerClosetWallMaterial,
    0,
    3.5,
    0
);


// ==========================================================
// CLOSET DOORS BEHIND THE PLAYER
// ==========================================================

addBox(
    thrillerClosetGroup,
    2.7,
    3.35,
    0.18,
    thrillerClosetWoodMaterial,
    -1.65,
    1.67,
    3.4
);


addBox(
    thrillerClosetGroup,
    2.7,
    3.35,
    0.18,
    thrillerClosetWoodMaterial,
    1.65,
    1.67,
    3.4
);


// Narrow crack between the doors.

addBox(
    thrillerClosetGroup,
    0.12,
    3.25,
    0.1,

    new THREE.MeshBasicMaterial({
        color: 0x020202
    }),

    0,
    1.68,
    3.3
);


// Thin warm light under the doors.

addBox(
    thrillerClosetGroup,
    5.2,
    0.035,
    0.12,

    new THREE.MeshBasicMaterial({
        color: 0xc28b5b
    }),

    0,
    0.04,
    3.29
);


// ==========================================================
// LEFT-SIDE SHELVING
// ==========================================================

for (
    const shelfHeight
    of [0.55, 1.45, 2.35]
) {

    addBox(
        thrillerClosetGroup,
        1.65,
        0.12,
        2.8,
        thrillerClosetWoodMaterial,
        -2.05,
        shelfHeight,
        -0.55
    );
}


// Shelf supports.

addBox(
    thrillerClosetGroup,
    0.12,
    2.9,
    2.8,
    thrillerClosetWoodMaterial,
    -2.82,
    1.45,
    -0.55
);


addBox(
    thrillerClosetGroup,
    0.12,
    2.9,
    2.8,
    thrillerClosetWoodMaterial,
    -1.28,
    1.45,
    -0.55
);


// Storage boxes.

addBox(
    thrillerClosetGroup,
    1.25,
    0.62,
    1.35,
    thrillerClosetBoxMaterial,
    -2.05,
    0.9,
    -0.65
);


addBox(
    thrillerClosetGroup,
    1.2,
    0.68,
    1.4,
    thrillerClosetBoxMaterial,
    -2.05,
    1.82,
    -0.55
);


addBox(
    thrillerClosetGroup,
    1.35,
    0.48,
    1.5,
    thrillerClosetHamperMaterial,
    -2.05,
    2.67,
    -0.45
);




// ==========================================================
// HAMPER
// ==========================================================

// Wider + shorter than the old giant brown box.

const closetHamperMaterial =
    new THREE.MeshStandardMaterial({
        color: 0x6f4c30,
        roughness: 1
    });


const closetHamper =
    new THREE.Mesh(

        new THREE.CylinderGeometry(
            0.58,
            0.48,
            1.05,
            16
        ),

        closetHamperMaterial
    );


closetHamper.position.set(
    -0.25,
    0.53,
    -1.65
);


thrillerClosetGroup.add(
    closetHamper
);

// ==========================================================
// REAL CLOTHES RACK - TEST
// ==========================================================

modelLoader.load(
    "assets/clothes-rack.glb",

    (gltf) => {

        const clothesRack =
            gltf.scene;


        // Measure the model.
        const rackBox =
            new THREE.Box3().setFromObject(
                clothesRack
            );


        const rackSize =
            rackBox.getSize(
                new THREE.Vector3()
            );


        const rackCenter =
            rackBox.getCenter(
                new THREE.Vector3()
            );


        if (
            rackSize.lengthSq() === 0
        ) {

            console.error(
                "clothes-rack.glb has no visible geometry."
            );

            return;
        }


        // Center its internal geometry.
        clothesRack.position.sub(
            rackCenter
        );


        // Auto-size the whole rack.
        const largestDimension =
            Math.max(
                rackSize.x,
                rackSize.y,
                rackSize.z
            );


        const targetRackSize =
            2.7;


        const rackScale =
            targetRackSize /
            largestDimension;


        clothesRack.scale.setScalar(
            rackScale
        );


        // Wrapper controls placement/orientation.
        const clothesRackWrapper =
            new THREE.Group();


        clothesRackWrapper.add(
            clothesRack
        );


        // Starting position on the right side
        // of the closet.
        clothesRackWrapper.position.set(
            1.55,
            0.88,
            -1.75
        );


        clothesRackWrapper.rotation.y =
            Math.PI;


        clothesRack.traverse(
            (object) => {

                if (object.isMesh) {

                    object.castShadow =
                        true;

                    object.receiveShadow =
                        true;
                }
            }
        );


        thrillerClosetGroup.add(
            clothesRackWrapper
        );


        console.log(
            "CLOTHES RACK LOADED",
            {
                rackSize,
                rackScale
            }
        );
    },

    undefined,

    (error) => {

        console.error(
            "CLOTHES RACK LOAD ERROR:",
            error
        );
    }
);
// ==========================================================
// REAL CLOSET ORGANIZER - RED CIRCLE SIDE
// ==========================================================

modelLoader.load(
    "assets/closet-organizer.glb",

    (gltf) => {

        const closetOrganizer =
            gltf.scene;


        // ==================================================
        // MEASURE MODEL
        // ==================================================

        const organizerBox =
            new THREE.Box3().setFromObject(
                closetOrganizer
            );


        const organizerSize =
            organizerBox.getSize(
                new THREE.Vector3()
            );


        const organizerCenter =
            organizerBox.getCenter(
                new THREE.Vector3()
            );


        if (
            organizerSize.lengthSq() === 0
        ) {

            console.error(
                "closet-organizer.glb has no visible geometry."
            );

            return;
        }


        // ==================================================
        // CENTER MODEL
        // ==================================================

        closetOrganizer.position.sub(
            organizerCenter
        );


        // ==================================================
        // AUTO-SIZE
        // ==================================================

        const largestDimension =
            Math.max(
                organizerSize.x,
                organizerSize.y,
                organizerSize.z
            );


        const targetOrganizerSize =
            3.5;


        const organizerScale =
            targetOrganizerSize /
            largestDimension;


        closetOrganizer.scale.setScalar(
            organizerScale
        );


        // ==================================================
        // WRAPPER
        // ==================================================

        const organizerWrapper =
            new THREE.Group();


        organizerWrapper.add(
            closetOrganizer
        );


        // ==================================================
        // ORGANIZER PLACEMENT
        // Target: far-left / red-circled wall
        // ==================================================

        organizerWrapper.position.set(
            -2.87,
            0.75,
            2.20
    
        );


        // Turn the organizer so its shelves face
        // inward toward the player.

        organizerWrapper.rotation.y =
            Math.PI / 2;


        // ==================================================
        // SHADOWS
        // ==================================================

        closetOrganizer.traverse(
            (object) => {

                if (object.isMesh) {

                    object.castShadow =
                        true;

                    object.receiveShadow =
                        true;
                }
            }
        );


        // ==================================================
        // ADD TO CLOSET
        // ==================================================

        thrillerClosetGroup.add(
            organizerWrapper
        );


        console.log(
            "CLOSET ORGANIZER LOADED",
            {
                organizerSize,
                organizerScale
            }
        );
    },

    undefined,

    (error) => {

        console.error(
            "CLOSET ORGANIZER LOAD ERROR:",
            error
        );
    }
);
// ----------------------------------------------------------
// HAMPER LID
// ----------------------------------------------------------

const closetHamperLid =
    new THREE.Mesh(

        new THREE.CylinderGeometry(
            0.61,
            0.61,
            0.08,
            16
        ),

        closetHamperMaterial
    );


closetHamperLid.position.set(
    -0.25,
    1.08,
    -1.65
);


thrillerClosetGroup.add(
    closetHamperLid
);
// ==========================================================
// THRILLER PHONE INTERACTION
// ==========================================================


// ==========================================================
// PHONE STATE
// ==========================================================

let lookingAtThrillerPhone = false;

let phoneBattery = 17;

let thrillerPhoneStage = 0;

// ==========================================================
// INVISIBLE PHONE HITBOX
// ==========================================================

// The visible phone is small, so this invisible target
// is deliberately larger and easier to aim at.

const thrillerPhoneHitbox =
    new THREE.Mesh(

        new THREE.BoxGeometry(
            1.7,
            0.6,
            1.8
        ),

        new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide
        })
    );


// Match the phone's general location.
thrillerPhoneHitbox.position.set(
    0.35,
    0.25,
    0.55
);


thrillerClosetGroup.add(
    thrillerPhoneHitbox
);


// ==========================================================
// CHECK PHONE PROMPT
// ==========================================================

// Same appearance as TAKE BAT and INVESTIGATE DOOR.

const phonePrompt =
    document.createElement("div");


phonePrompt.textContent =
    "CHECK PHONE";


phonePrompt.style.position =
    "fixed";

phonePrompt.style.left =
    "50%";

phonePrompt.style.bottom =
    "105px";

phonePrompt.style.transform =
    "translateX(-50%)";

phonePrompt.style.zIndex =
    "120";

phonePrompt.style.padding =
    "13px 22px";

phonePrompt.style.color =
    "#ff6666";

phonePrompt.style.background =
    "rgba(18, 0, 0, 0.94)";

phonePrompt.style.border =
    "2px solid #ff3333";

phonePrompt.style.borderRadius =
    "5px";

phonePrompt.style.fontFamily =
    "Arial, sans-serif";

phonePrompt.style.fontSize =
    "16px";

phonePrompt.style.fontWeight =
    "bold";

phonePrompt.style.letterSpacing =
    "2px";

phonePrompt.style.textShadow =
    "0 0 8px red, 0 0 16px red";

phonePrompt.style.boxShadow =
    "0 0 12px red, " +
    "0 0 26px rgba(255, 0, 0, 0.7)";


// Reuse our existing pulsing animation.
phonePrompt.style.animation =
    "horrorPromptPulse 1.15s ease-in-out infinite";


// IMPORTANT:
//
// Just like TAKE BAT, this prompt must NOT
// intercept the canvas interaction.
phonePrompt.style.pointerEvents =
    "none";


phonePrompt.style.display =
    "none";


document.body.appendChild(
    phonePrompt
);


// ==========================================================
// DETECT PHONE WITH CROSSHAIR
// ==========================================================

function updateThrillerPhonePrompt() {

    // Only check the phone while actually
    // inside the 3D closet.

    if (
        gameState !== "thrillerCloset"
    ) {

        lookingAtThrillerPhone =
            false;


        phonePrompt.style.display =
            "none";


        return;
    }


    scene.updateMatrixWorld(
        true
    );


    camera.updateMatrixWorld(
        true
    );


    raycaster.setFromCamera(
        crosshairCenter,
        camera
    );


    const phoneHits =
        raycaster.intersectObject(
            thrillerPhoneHitbox,
            false
        );


    lookingAtThrillerPhone =
        phoneHits.length > 0;


    phonePrompt.style.display =
        lookingAtThrillerPhone
            ? "block"
            : "none";
}


// ==========================================================
// PHONE SECURITY SCREEN
// REAL HALLWAY CAMERA IMAGE VERSION
// ==========================================================

const thrillerPhoneScreen =
    document.createElement("section");


thrillerPhoneScreen.setAttribute(
    "aria-label",
    "Home security phone feed"
);


thrillerPhoneScreen.style.position =
    "fixed";

thrillerPhoneScreen.style.inset =
    "0";

thrillerPhoneScreen.style.zIndex =
    "800";

thrillerPhoneScreen.style.display =
    "none";

thrillerPhoneScreen.style.alignItems =
    "center";

thrillerPhoneScreen.style.justifyContent =
    "center";

thrillerPhoneScreen.style.padding =
    "24px";

thrillerPhoneScreen.style.background =
    "rgba(0, 0, 0, 0.68)";

thrillerPhoneScreen.style.fontFamily =
    "Arial, Helvetica, sans-serif";


thrillerPhoneScreen.innerHTML = `

    <style>

        /* ================================================ */
        /* PHONE SHELL                                      */
        /* ================================================ */

        #thrillerPhoneShell {
            width: min(390px, 92vw);

            padding: 18px;

            color: #e9edf7;

            background:
                linear-gradient(
                    180deg,
                    #080a0e,
                    #030405
                );

            border:
                2px solid #30343e;

            border-radius:
                30px;

            box-shadow:
                0 0 25px rgba(82, 125, 255, 0.25),
                0 25px 70px rgba(0, 0, 0, 0.95);
        }


        /* ================================================ */
        /* TIME + BATTERY                                   */
        /* ================================================ */

        #thrillerPhoneStatus {
            display: flex;

            align-items: center;

            justify-content: space-between;

            padding:
                5px 8px 15px;

            font-size:
                0.88rem;
        }


        #thrillerPhoneTime {
            color: #eeeeee;

            font-weight: 700;
        }


        #thrillerPhoneBattery {
            color: #ff514a;

            font-weight: 800;

            text-shadow:
                0 0 7px red;
        }


        /* ================================================ */
        /* HOME SECURITY HEADER                             */
        /* ================================================ */

        #thrillerPhoneHeader {
            padding: 12px;

            border-top:
                1px solid #20242d;

            border-bottom:
                1px solid #20242d;
        }


        #thrillerPhoneHeader strong {
            display: block;

            margin-bottom: 4px;

            color: white;

            font-size: 1.25rem;
        }


        #thrillerPhoneHeader span {
            color: #aeb6ca;

            font-size: 0.82rem;
        }


        /* ================================================ */
        /* CAMERA FEED                                      */
        /* ================================================ */

        #thrillerCameraFeed {
            position: relative;

            height: 330px;

            margin-top: 14px;

            overflow: hidden;

            background: #020202;

            border:
                1px solid #293040;
        }


        #hallwayCameraImage {
            position: absolute;

            inset: 0;

            width: 100%;
            height: 100%;

            object-fit: cover;

            object-position:
                center center;

            filter:
                grayscale(1)
                brightness(0.88)
                contrast(1.15);

            transform:
                scale(1.025);

            transition:
                filter 0.15s ease,
                transform 0.15s ease;
                <img
    id="hallwayCameraImage"
    src="assets/hallway-camera.png"
    alt="A high-angle security camera view looking down a dark upstairs hallway with closed doors along both sides of it."
>

        }



        /* ================================================ */
        /* LIVE + RECORDING                                 */
        /* ================================================ */

        #thrillerCameraLabels {
            position: absolute;

            left: 0;
            right: 0;
            top: 0;

            z-index: 20;

            display: flex;

            justify-content: space-between;

            padding: 10px;

            font-size: 0.76rem;

            font-weight: 800;

            letter-spacing: 0.08em;

            pointer-events: none;
        }


        #thrillerLive {
            color: #47ff64;

            padding:
                4px 7px;

            background:
                rgba(0, 0, 0, 0.55);

            border-radius:
                5px;
        }


        #thrillerRecording {
            color: #ff4550;

            padding:
                4px 7px;

            background:
                rgba(0, 0, 0, 0.55);

            border-radius:
                5px;
        }


        /* ================================================ */
        /* CAMERA SCAN LINES                                */
        /* ================================================ */

        #securityImageNoise {
            position: absolute;

            inset: 0;

            z-index: 10;

            pointer-events: none;

            opacity: 0.58;

            background:
                repeating-linear-gradient(
                    0deg,
                    transparent 0px,
                    transparent 3px,
                    rgba(255, 255, 255, 0.05) 4px
                );
        }


        /* ================================================ */
        /* SMALL SIGNAL TEAR                                */
        /* ================================================ */

        #securityImageGlitch {
            position: absolute;

            left: -5%;
            top: 58%;

            z-index: 11;

            width: 110%;
            height: 7px;

            pointer-events: none;

            opacity: 0.50;

            background:
                rgba(205, 225, 240, 0.28);

            box-shadow:
                0 0 8px rgba(180, 205, 230, 0.15);
        }


        /* ================================================ */
        /* DISTORTED SHADOW                                 */
        /* ================================================ */

        #securityShadow {
            position: absolute;

            left: 43%;
            top: 27%;

            z-index: 12;

            width: 10%;
            height: 34%;

            opacity: 0;

            background:
                linear-gradient(
                    90deg,
                    transparent,
                    rgba(0, 0, 0, 0.92),
                    transparent
                );

            filter:
                blur(5px);

            transform:
                skewX(-5deg);

            transition:
                left 0.45s ease,
                opacity 0.15s ease;

            pointer-events: none;
        }


        /* ================================================ */
        /* EXTRA SIGNAL BANDS                               */
        /* ================================================ */

        .phoneStaticBand {
            position: absolute;

            left: -5%;

            z-index: 13;

            width: 110%;

            pointer-events: none;

            opacity: 0;

            background:
                linear-gradient(
                    90deg,
                    transparent,
                    rgba(230, 240, 250, 0.28),
                    transparent
                );

            transition:
                opacity 0.12s ease;
        }


        #phoneStaticBandOne {
            top: 35%;

            height: 7px;
        }


        #phoneStaticBandTwo {
            top: 74%;

            height: 4px;
        }


        /* ================================================ */
        /* STORY MESSAGE                                    */
        /* ================================================ */

        #thrillerPhoneMessage {
            padding:
                17px 8px 10px;

            color: #d5dae6;

            line-height: 1.5;

            text-align: center;
        }


        /* ================================================ */
        /* STORY BUTTON                                     */
        /* ================================================ */

        #thrillerPhoneClose {
            display: block;

            width: 100%;

            margin-top: 14px;

            padding:
                13px 18px;

            color: #ff5a54;

            background: #120000;

            border:
                1px solid #ff3832;

            border-radius:
                4px;

            font-weight: 800;

            letter-spacing: 0.08em;

            cursor: pointer;

            text-shadow:
                0 0 7px red;

            box-shadow:
                0 0 10px rgba(255, 0, 0, 0.6);
        }


        #thrillerPhoneClose:hover,
        #thrillerPhoneClose:focus-visible {
            color: white;

            background: #650000;

            box-shadow:
                0 0 15px red,
                0 0 32px rgba(255, 0, 0, 0.85);

            outline: none;
        }

    </style>


    <div id="thrillerPhoneShell">


        <div id="thrillerPhoneStatus">

            <span id="thrillerPhoneTime">
                2:12 AM
            </span>

            <span id="thrillerPhoneBattery">
                17%
            </span>

        </div>


        <div id="thrillerPhoneHeader">

            <strong>
                Home Security
            </strong>

            <span>
                Backup Data · Weak Signal · Wi-Fi Offline
            </span>

        </div>


        <div id="thrillerCameraFeed">


            <img
                id="hallwayCameraImage"
                src="assets/hallway-camera.png"
                alt="High-angle security camera view looking down the dark upstairs hallway."
            >


            <div id="thrillerCameraLabels">

                <span id="thrillerLive">
                    ● LIVE
                </span>

                <span id="thrillerRecording">
                    ● RECORDING
                </span>

            </div>


            <div id="securityImageNoise"></div>


            <div id="securityImageGlitch"></div>


            <div id="securityShadow"></div>


            <div
                id="phoneStaticBandOne"
                class="phoneStaticBand"
            ></div>


            <div
                id="phoneStaticBandTwo"
                class="phoneStaticBand"
            ></div>


        </div>


        <div id="thrillerPhoneMessage">
            Hallway Cam 01 is connected through backup data.
        </div>


        <button
            id="thrillerPhoneClose"
            type="button"
        >
            KEEP WATCHING
        </button>


    </div>
`;


document.body.appendChild(
    thrillerPhoneScreen
);
// ==========================================================
// GET PHONE-SCREEN ELEMENTS
// ==========================================================

const thrillerPhoneBattery =
    document.getElementById(
        "thrillerPhoneBattery"
    );
const thrillerPhoneTime =
    document.getElementById(
        "thrillerPhoneTime"
    );

const thrillerPhoneClose =
    document.getElementById(
        "thrillerPhoneClose"
    );


// Give this real button our normal hover/click glow.

applyButtonGlow(
    thrillerPhoneClose
);


// ==========================================================
// OPEN PHONE SCREEN
// ==========================================================

 function openThrillerPhone() {
const securityShadow =
    document.getElementById(
        "securityShadow"
    );


if (securityShadow) {

    securityShadow.style.opacity =
        "0";


    securityShadow.style.left =
        "43%";
}
    // Start every Thriller run at 17%.
    phoneBattery = 17;

    thrillerPhoneStage = 0;


    updatePhoneBattery(
    17
);

    const phoneMessage =
        document.getElementById(
            "thrillerPhoneMessage"
        );


    phoneMessage.textContent =
        "Hallway Cam 01 is connected through backup data. " +
        "The signal is weak because the Wi-Fi is offline.";


    thrillerPhoneClose.textContent =
        "WATCH FEED";


    thrillerPhoneScreen.style.display =
        "flex";


    phonePrompt.style.display =
        "none";


    gameState =
        "thrillerPhone";
}


// ==========================================================
// CLICK PHONE IN THE 3D CLOSET
// ==========================================================

renderer.domElement.addEventListener(
    "pointerdown",
    () => {

        if (
            gameState !== "thrillerCloset" ||
            !lookingAtThrillerPhone
        ) {

            return;
        }


        // Bright activation flash.

        phonePrompt.style.color =
            "white";


        phonePrompt.style.background =
            "#950000";


        phonePrompt.style.boxShadow =
            "0 0 18px red, 0 0 38px red";


        window.setTimeout(
            () => {

                openThrillerPhone();

            },
            120
        );
    }
);


// ==========================================================
// THRILLER PHONE STORY SEQUENCE
// ==========================================================

function updatePhoneBattery(
    newBattery
) {

    phoneBattery =
        newBattery;
 // Update battery percentage.
    

    thrillerPhoneBattery.textContent =
        `${phoneBattery}%`;
        setSecurityGlitchLevel(
    phoneBattery
);
        // Match the story time to the battery stage.
    const phoneTime =
        document.getElementById(
            "thrillerPhoneTime"
        );


    // Safety check prevents a missing element
    // from crashing the game.
    if (!phoneTime) {
        return;
    }


    if (phoneBattery === 17) {

        phoneTime.textContent =
            "2:12 AM";

    } else if (phoneBattery === 16) {

        phoneTime.textContent =
            "2:13 AM";

    } else if (phoneBattery === 15) {

        phoneTime.textContent =
            "2:15 AM";

    } else if (phoneBattery === 14) {

        phoneTime.textContent =
            "2:18 AM";
    }
}

// ==========================================================
// SECURITY FEED DEGRADATION
// ==========================================================

function setSecurityGlitchLevel(
    battery
) {

    const feed =
        document.getElementById(
            "thrillerCameraFeed"
        );


    const hallway =
        document.getElementById(
            "securityHallway"
        );


    const bandOne =
        document.getElementById(
            "cameraGlitchBandOne"
        );


    const bandTwo =
        document.getElementById(
            "cameraGlitchBandTwo"
        );


    const bandThree =
        document.getElementById(
            "cameraGlitchBandThree"
        );


    if (
        !feed ||
        !hallway
    ) {
        return;
    }


    // ------------------------------------------------------
    // 17% - weak but readable
    // ------------------------------------------------------

    if (
        battery === 17
    ) {

        feed.style.setProperty(
            "--feed-brightness",
            "0.72"
        );

        feed.style.setProperty(
            "--feed-contrast",
            "1.25"
        );

        feed.style.setProperty(
            "--static-opacity",
            "0.07"
        );


        hallway.style.transform =
            "translateX(0px)";


        if (bandOne) {
            bandOne.style.opacity =
                "0.12";
        }

        if (bandTwo) {
            bandTwo.style.opacity =
                "0";
        }

        if (bandThree) {
            bandThree.style.opacity =
                "0";
        }
    }


    // ------------------------------------------------------
    // 16% - first obvious corruption
    // ------------------------------------------------------

    else if (
        battery === 16
    ) {

        feed.style.setProperty(
            "--feed-brightness",
            "0.62"
        );

        feed.style.setProperty(
            "--feed-contrast",
            "1.5"
        );

        feed.style.setProperty(
            "--static-opacity",
            "0.14"
        );


        hallway.style.transform =
            "translateX(3px)";


        if (bandOne) {
            bandOne.style.opacity =
                "0.48";
        }

        if (bandTwo) {
            bandTwo.style.opacity =
                "0.22";
        }

        if (bandThree) {
            bandThree.style.opacity =
                "0";
        }
    }


    // ------------------------------------------------------
    // 15% - unstable feed
    // ------------------------------------------------------

    else if (
        battery === 15
    ) {

        feed.style.setProperty(
            "--feed-brightness",
            "0.50"
        );

        feed.style.setProperty(
            "--feed-contrast",
            "1.8"
        );

        feed.style.setProperty(
            "--static-opacity",
            "0.22"
        );


        hallway.style.transform =
            "translateX(-5px) scale(1.015)";


        if (bandOne) {
            bandOne.style.opacity =
                "0.7";
        }

        if (bandTwo) {
            bandTwo.style.opacity =
                "0.52";
        }

        if (bandThree) {
            bandThree.style.opacity =
                "0.28";
        }
    }


    // ------------------------------------------------------
    // 14% - badly corrupted
    // ------------------------------------------------------

    else if (
        battery === 14
    ) {

        feed.style.setProperty(
            "--feed-brightness",
            "0.38"
        );

        feed.style.setProperty(
            "--feed-contrast",
            "2.15"
        );

        feed.style.setProperty(
            "--static-opacity",
            "0.34"
        );


        hallway.style.transform =
            "translateX(7px) scale(1.025)";


        if (bandOne) {
            bandOne.style.opacity =
                "0.9";
        }

        if (bandTwo) {
            bandTwo.style.opacity =
                "0.75";
        }

        if (bandThree) {
            bandThree.style.opacity =
                "0.65";
        }
    }
}
// ----------------------------------------------------------
// SECURITY FEED GLITCH
// ----------------------------------------------------------

function flashSecurityFeed() {

    const feedImage =
        document.getElementById(
            "hallwayCameraImage"
        );


    const mainGlitch =
        document.getElementById(
            "securityImageGlitch"
        );


    const bandOne =
        document.getElementById(
            "phoneStaticBandOne"
        );


    const bandTwo =
        document.getElementById(
            "phoneStaticBandTwo"
        );


    if (!feedImage) {
        return;
    }


    // First violent signal jump.

    feedImage.style.transform =
        "translateX(11px) scale(1.055)";


    feedImage.style.filter =
        "grayscale(1) brightness(1.15) contrast(1.9)";


    if (mainGlitch) {

        mainGlitch.style.opacity =
            "0.95";


        mainGlitch.style.top =
            "35%";
    }


    if (bandOne) {

        bandOne.style.opacity =
            "0.9";
    }


    if (bandTwo) {

        bandTwo.style.opacity =
            "0.65";
    }


    // Jump the image in the opposite direction.

    window.setTimeout(
        () => {

            feedImage.style.transform =
                "translateX(-8px) scale(1.045)";


            feedImage.style.filter =
                "grayscale(1) brightness(0.55) contrast(2.1)";


            if (mainGlitch) {

                mainGlitch.style.top =
                    "68%";
            }

        },
        110
    );


    // Brief bright signal flash.

    window.setTimeout(
        () => {

            feedImage.style.transform =
                "translateX(4px) scale(1.04)";


            feedImage.style.filter =
                "grayscale(1) brightness(1.3) contrast(1.6)";

        },
        220
    );


    // Settle back into the readable security feed.

    window.setTimeout(
        () => {

            feedImage.style.transform =
                "scale(1.025)";


            feedImage.style.filter =
                "grayscale(1) brightness(0.88) contrast(1.15)";


            if (mainGlitch) {

                mainGlitch.style.opacity =
                    "0.5";


                mainGlitch.style.top =
                    "58%";
            }


            if (bandOne) {

                bandOne.style.opacity =
                    "0";
            }


            if (bandTwo) {

                bandTwo.style.opacity =
                    "0";
            }

        },
        420
    );
}


// ==========================================================
// PHONE STORY BUTTON
// ==========================================================

thrillerPhoneClose.addEventListener(
    "click",
    () => {

        const phoneMessage =
            document.getElementById(
                "thrillerPhoneMessage"
            );


        // --------------------------------------------------
        // STAGE 0
        // 17% -> 16%
        // --------------------------------------------------

        if (
            thrillerPhoneStage === 0
        ) {

            thrillerPhoneStage =
                1;


            updatePhoneBattery(
                16
            );


            flashSecurityFeed();


            phoneMessage.textContent =
                "Something crosses the upstairs hallway. " +
                "The image breaks apart before you can tell " +
                "what moved.";


            thrillerPhoneClose.textContent =
                "KEEP WATCHING";


            return;
        }


        // --------------------------------------------------
        // STAGE 1
        // 16% -> 15%
        // --------------------------------------------------

        if (
            thrillerPhoneStage === 1
        ) {

            thrillerPhoneStage =
                2;


            updatePhoneBattery(
                15
            );


            flashSecurityFeed();


            phoneMessage.textContent =
                "The hallway is empty again. No footsteps. " +
                "No movement. Nothing confirms that whatever " +
                "crossed the camera is gone.";


            thrillerPhoneClose.textContent =
                "LISTEN";


            return;
        }


        // --------------------------------------------------
        // STAGE 2
        // 15% -> 14%
        // --------------------------------------------------

        if (
            thrillerPhoneStage === 2
        ) {

            thrillerPhoneStage =
                3;


            updatePhoneBattery(
                14
            );


            phoneMessage.textContent =
                "A floorboard creaks somewhere outside the " +
                "closet. The security feed shows nothing.";


            thrillerPhoneClose.textContent =
                "LOG CHOICE";


            return;
        }


        // --------------------------------------------------
        // STAGE 3
        // ANALYSIS COMES NEXT
        // --------------------------------------------------

       if (
    thrillerPhoneStage === 3
) {

    // Prevent this stage from firing twice.
    thrillerPhoneStage = 4;

    // Open the Thriller Choice Logged screen.
    showThrillerChoiceLogged();

    return;
}
    }
);
// ==========================================================
// SMALL PHONE ON THE FLOOR
// ==========================================================

const thrillerPhoneBody =
    addBox(
        thrillerClosetGroup,

        // Small smartphone-sized body
        0.42,
        0.055,
        0.78,

        new THREE.MeshStandardMaterial({
            color: 0x050505,
            metalness: 0.3,
            roughness: 0.35
        }),

        // Closer to the player
        0.35,
        0.07,
        0.55
    );


const thrillerPhoneScreenMesh =
    addBox(
        thrillerClosetGroup,

        // Screen slightly smaller than phone body
        0.36,
        0.018,
        0.67,

        new THREE.MeshBasicMaterial({
            color: 0x17233a
        }),

        // Directly on top of phone body
        0.35,
        0.105,
        0.55
    );


// ==========================================================
// RED BATTERY WARNING MARK
// ==========================================================

addBox(
    thrillerClosetGroup,

    0.11,
    0.018,
    0.035,

    new THREE.MeshBasicMaterial({
        color: 0xff3030
    }),

    // Near top-right area of phone screen
    0.44,
    0.118,
    0.30
);

// ==========================================================
// CLOSET LIGHTING
// ==========================================================

const thrillerClosetAmbient =
    new THREE.HemisphereLight(
        0x74675c,
        0x090604,
        0.35
    );


thrillerClosetGroup.add(
    thrillerClosetAmbient
);


const thrillerDoorLight =
    new THREE.PointLight(
        0xd7a26f,
        2.8,
        5
    );


thrillerDoorLight.position.set(
    0,
    0.35,
    2.7
);


thrillerClosetGroup.add(
    thrillerDoorLight
);


// Phone screen glow.

const thrillerPhoneGlow =
    new THREE.PointLight(
        0x527dff,
        2.2,
        3
    );


thrillerPhoneGlow.position.set(
    0.45,
    0.45,
    -0.05
);


thrillerClosetGroup.add(
    thrillerPhoneGlow
);


// ==========================================================
// START THE 3D CLOSET
// ==========================================================

function startThrillerCloset() {

    gameState =
        "thrillerCloset";


    // Hide the house scenes.

    downstairs.visible =
        false;


    upstairs.visible =
        false;


    // Show the closet.

    thrillerClosetGroup.visible =
        true;


    // Hide text-page screens.

    intro.style.display =
        "none";


    choices.style.display =
        "none";


    interactPrompt.style.display =
        "none";


    doorPrompt.style.display =
        "none";


    slasherAnalysis.style.display =
        "none";


    slasherResearchPage.style.display =
        "none";


    // Put the player inside the closet
    // at a crouched height.

    camera.position.set(
        0,
        1.15,
        2
    );


    yaw =
        0;


    pitch =
        -0.08;


    camera.rotation.y =
        yaw;


    camera.rotation.x =
        pitch;


    camera.updateMatrixWorld(
        true
    );


    // Narrow, weaker flashlight in the closet.

    flashlight.intensity =
        12;


    flashlight.distance =
        7;


    showStatus(
        "THE CLOSET DOOR CLOSES. LOOK AROUND.",
        4500
    );
}


// ==========================================================
// ENTER CLOSET FROM THE OPENING CHOICE
// ==========================================================

hideChoice.addEventListener(
    "click",
    () => {

        if (hasBat) {
            return;
        }


        fadeToBlack(
            () => {

                startThrillerCloset();

            }
        );
    }
);


// ==========================================================
// ENTER CLOSET FROM THE SLASHER RESEARCH PAGE
// ==========================================================

tryThrillerRoute.addEventListener(
    "click",
    () => {

        fadeToBlack(
            () => {

                startThrillerCloset();

            }
        );
    }
);
// ==========================================================
// THRILLER CHOICE LOGGED SCREEN
// ==========================================================

const thrillerChoiceLogged =
    document.createElement("section");


thrillerChoiceLogged.style.position =
    "fixed";

thrillerChoiceLogged.style.inset =
    "0";

thrillerChoiceLogged.style.zIndex =
    "900";

thrillerChoiceLogged.style.display =
    "none";

thrillerChoiceLogged.style.alignItems =
    "center";

thrillerChoiceLogged.style.justifyContent =
    "center";

thrillerChoiceLogged.style.padding =
    "40px";

thrillerChoiceLogged.style.overflowY =
    "auto";

thrillerChoiceLogged.style.background =
    "#080808";

thrillerChoiceLogged.style.color =
    "#eeeeee";

thrillerChoiceLogged.style.fontFamily =
    "Arial, Helvetica, sans-serif";


thrillerChoiceLogged.innerHTML = `

    <div style="
        width:min(820px, 92vw);
        padding:36px;
        background:#101010;
        border-left:4px solid #ff3333;
        box-shadow:
            0 0 28px rgba(255,0,0,.22),
            0 20px 60px rgba(0,0,0,.9);
    ">

        <div style="
            color:#ff5555;
            font-size:14px;
            font-weight:800;
            letter-spacing:3px;
            margin-bottom:9px;
            text-shadow:0 0 8px red;
        ">
            CHOICE LOGGED
        </div>

        <h1 style="
            margin:0 0 26px;
            color:#ffffff;
            font-size:30px;
        ">
            HIDE &amp; LISTEN CLOSELY
        </h1>

        <div style="
            padding:18px 0;
            margin-bottom:24px;
            border-top:1px solid #333;
            border-bottom:1px solid #333;
            line-height:2;
        ">

            <strong style="color:#ff5555;">
                TIME:
            </strong>
            2:18 AM

        

            <strong style="color:#ff5555;">
                SIGNAL:
            </strong>
            Weak (5G Backup - Offline Wi-Fi)

            

            <strong style="color:#ff5555;">
                PHONE BATTERY:
            </strong>
            14%

        

            <strong style="color:#ff5555;">
                PRIMARY SYSTEM:
            </strong>
            Prefrontal Cortex &amp; Anticipatory Anxiety

        </div>

        <p style="
            color:#dddddd;
            font-size:17px;
            line-height:1.75;
        ">
            You stayed silent, hid in the nearest dark closet,
            and opened up your battery-backed security home
            camera app on cellular data.
        </p>

        <p style="
            color:#dddddd;
            font-size:17px;
            line-height:1.75;
        ">
            Due to the fact the house lost power and Wi-Fi,
            your camera feed is glitchy. You can barely make
            out the shadow moving upstairs. Instead of an
            instant fight or flight response, your brain locks
            into a slower, hyper-focused type of dread.
        </p>

        <div style="
            margin-top:32px;
            padding-top:25px;
            border-top:1px solid #333;
            text-align:center;
        ">

            <div style="
                color:#ff4848;
                font-size:23px;
                font-weight:bold;
                letter-spacing:3px;
                text-shadow:
                    0 0 8px red,
                    0 0 18px rgba(255,0,0,.7);
            ">
                WELCOME TO THE THRILLER BRAIN
            </div>

            <button
                id="continueThriller"
                type="button"
                style="margin-top:26px;"
            >
                CONTINUE
            </button>

        </div>

    </div>

`;


document.body.appendChild(
    thrillerChoiceLogged
);


const continueThriller =
    document.getElementById(
        "continueThriller"
    );


applyButtonGlow(
    continueThriller
);


// Temporary behavior until we add the full
// Thriller Brain research page.

// ==========================================================
// OPEN FULL THRILLER BRAIN
// ==========================================================

continueThriller.addEventListener(
    "click",
    () => {

        fadeToBlack(
            () => {

                thrillerChoiceLogged.style.display =
                    "none";


                thrillerResearchPage.style.display =
                    "block";


                thrillerResearchPage.scrollTop =
                    0;


                gameState =
                    "thrillerResearch";
            }
        );

    }
);

function showThrillerChoiceLogged() {

    fadeToBlack(
        () => {

            thrillerPhoneScreen.style.display =
                "none";

            thrillerClosetGroup.visible =
                false;

            phonePrompt.style.display =
                "none";

            thrillerChoiceLogged.style.display =
                "flex";

            gameState =
                "thrillerChoiceLogged";
        }
    );
}
// ==========================================================
// PAGE 3: THRILLER BRAIN RESEARCH
// ==========================================================

const thrillerResearchPage =
    document.createElement("section");


thrillerResearchPage.setAttribute(
    "aria-label",
    "Thriller Brain research"
);


thrillerResearchPage.style.position =
    "fixed";

thrillerResearchPage.style.inset =
    "0";

thrillerResearchPage.style.zIndex =
    "950";

thrillerResearchPage.style.display =
    "none";

thrillerResearchPage.style.overflowY =
    "auto";

thrillerResearchPage.style.color =
    "#ffffff";

thrillerResearchPage.style.fontFamily =
    "Arial, Helvetica, sans-serif";

thrillerResearchPage.style.background =
    "linear-gradient(180deg, #250504 0%, #7c1711 45%, #290504 100%)";


thrillerResearchPage.innerHTML = `

    <style>

        .thriller-research-content {
            width: min(1120px, calc(100% - 48px));
            margin: 0 auto;
            padding: 65px 0;
        }


        .thriller-kicker {
            margin-bottom: 12px;

            color: #ff817a;

            font-size: 0.82rem;
            font-weight: 800;

            letter-spacing: 0.22em;
            text-transform: uppercase;
        }


        .thriller-title {
            max-width: 950px;
            margin: 0 0 20px;

            color: #ffffff;

            font-size: clamp(2.2rem, 5vw, 4.6rem);
            line-height: 1;

            text-transform: uppercase;

            text-shadow:
                0 0 12px rgba(255, 0, 0, 0.65),
                0 10px 30px rgba(0, 0, 0, 0.8);
        }


        .thriller-intro {
            max-width: 940px;
            margin: 0 0 52px;

            color: #f6dfdc;

            font-size: 1.08rem;
            line-height: 1.75;
        }


        .thriller-section {
            padding: 42px 0;

            border-top:
                1px solid rgba(255, 190, 185, 0.25);
        }


        .thriller-section-grid {
            display: grid;

            grid-template-columns:
                minmax(300px, 0.9fr)
                minmax(0, 1.1fr);

            gap: 44px;

            align-items: center;
        }


        .thriller-section-grid.reverse {
            grid-template-columns:
                minmax(0, 1.1fr)
                minmax(300px, 0.9fr);
        }


        .thriller-file-number {
            margin-bottom: 10px;

            color: #ff776f;

            font-size: 0.8rem;
            font-weight: 800;

            letter-spacing: 0.2em;
        }


        .thriller-section h2 {
            margin: 0 0 18px;

            color: #ffffff;

            font-size: clamp(1.4rem, 3vw, 2.2rem);
            line-height: 1.2;
        }


        .thriller-section p {
            margin: 0 0 16px;

            color: #f6e0de;

            font-size: 1.04rem;
            line-height: 1.78;
        }


        .thriller-source {
            color: #ffd1cd;

            font-weight: 700;

            text-decoration: underline;
            text-decoration-color: #ff675e;
            text-underline-offset: 4px;
        }


        .thriller-source:hover,
        .thriller-source:focus-visible {
            color: #ffffff;

            text-shadow:
                0 0 8px red;

            outline:
                3px solid #ffffff;

            outline-offset:
                3px;
        }


        .thriller-media {
            padding: 12px;

            background:
                rgba(4, 0, 0, 0.65);

            border:
                1px solid rgba(255, 100, 90, 0.45);

            box-shadow:
                0 0 24px rgba(255, 0, 0, 0.18),
                0 18px 45px rgba(0, 0, 0, 0.45);
        }


        .thriller-media iframe {
            display: block;

            width: 100%;

            border: 0;
        }


        .thriller-gif iframe {
            min-height: 420px;
        }


        .thriller-video iframe {
            height: auto;

            aspect-ratio: 16 / 9;
        }


        .thriller-media-caption {
            margin: 12px 4px 0;

            color: #f5d4d0;

            font-size: 0.92rem;
            font-style: italic;
            line-height: 1.55;
        }


        .thriller-cheat-sheet {
            margin-top: 45px;

            background:
                rgba(20, 0, 0, 0.48);

            border:
                1px solid rgba(255, 100, 90, 0.5);
        }


        .thriller-cheat-sheet summary {
            padding: 24px 26px;

            color: #ffffff;

            font-size: clamp(1.3rem, 3vw, 2rem);
            font-weight: 800;

            cursor: pointer;

            list-style: none;

            text-shadow:
                0 0 8px rgba(255, 0, 0, 0.7);
        }


        .thriller-cheat-sheet summary::-webkit-details-marker {
            display: none;
        }


        .thriller-cheat-sheet summary::after {
            content: " +";

            color: #ff6b63;
        }


        .thriller-cheat-sheet[open] summary::after {
            content: " −";
        }


        .thriller-cheat-sheet summary:focus-visible {
            outline:
                3px solid #ffffff;

            outline-offset:
                4px;
        }


        .thriller-cheat-content {
            padding: 0 28px 28px;

            border-top:
                1px solid rgba(255, 255, 255, 0.14);
        }


        .thriller-cheat-content p {
            color: #f8e5e3;

            line-height: 1.7;
        }


        .thriller-choice-summary {
            margin-top: 45px;
            padding: 30px;

            background:
                rgba(8, 0, 0, 0.55);

            border-left:
                4px solid #ff4138;
        }


        .thriller-choice-summary h2 {
            margin: 0 0 14px;

            color: #ff746d;
        }


        .thriller-choice-summary p {
            margin: 0 0 15px;

            color: #f5dddd;

            line-height: 1.75;
        }


        .thriller-choice-summary p:last-child {
            margin-bottom: 0;
        }


        .thriller-ending {
            margin: 45px 0 10px;

            text-align: center;
        }


        #trySlasherRoute {
            width: min(760px, 100%);

            padding: 17px 25px;

            color: #ff5f58;
            background: #100000;

            border:
                2px solid #ff3e36;

            border-radius: 5px;

            font-size: 1rem;
            font-weight: 800;

            letter-spacing: 0.07em;

            cursor: pointer;

            text-shadow:
                0 0 8px red;

            box-shadow:
                0 0 12px rgba(255, 0, 0, 0.65),
                0 0 28px rgba(255, 0, 0, 0.28);

            transition:
                color 0.15s ease,
                background 0.15s ease,
                box-shadow 0.15s ease,
                transform 0.15s ease;
        }


        #trySlasherRoute:hover,
        #trySlasherRoute:focus-visible {
            color: #ffffff;
            background: #710000;

            box-shadow:
                0 0 16px red,
                0 0 38px rgba(255, 0, 0, 0.8);

            transform:
                translateY(-2px);

            outline:
                3px solid #ffffff;

            outline-offset:
                4px;
        }


        #trySlasherRoute:active {
            background: #a00000;

            transform:
                scale(0.98);
        }


        .thriller-hidden-description {
            position: absolute;

            width: 1px;
            height: 1px;

            overflow: hidden;

            clip:
                rect(0 0 0 0);

            clip-path:
                inset(50%);

            white-space: nowrap;
        }


        @media (max-width: 800px) {

            .thriller-section-grid,
            .thriller-section-grid.reverse {
                grid-template-columns: 1fr;
            }


            .thriller-media {
                order: 2;
            }


            .thriller-copy {
                order: 1;
            }

        }

    </style>


    <main class="thriller-research-content">


        <div class="thriller-kicker">
            Path B · The Thriller Brain
        </div>


        <h1 class="thriller-title">
            Why Psychological Thrillers Create Prolonged Dread
        </h1>


        <p class="thriller-intro">

            Slashers often confront viewers with visible danger
            and sudden threat spikes. Psychological thrillers such
            as <em>Hush</em> and <em>Psycho</em> often rely on
            sustained uncertainty instead.

            By withholding information, stretching silence, and
            delaying answers, these films encourage the audience
            to imagine threats that have not yet been fully revealed.

        </p>


        <!-- ================================================= -->
        <!-- FILE 01                                           -->
        <!-- ================================================= -->


        <section class="thriller-section">


            <div class="thriller-section-grid">


                <div class="thriller-media thriller-gif">


                    <iframe
                        src="https://giphy.com/embed/s43wGfllvH0D1GNn6c"
                        title="Looping GIF showing a figure cautiously peeking out from concealment"
                        allowfullscreen
                    ></iframe>


                    <span class="thriller-hidden-description">

                        A figure remains partially concealed and
                        cautiously looks outward from a hiding place.

                    </span>


                    <p class="thriller-media-caption">

                        Incomplete visual information encourages the
                        viewer to continue searching the scene for a
                        pattern or possible threat.

                        <a
                            class="thriller-source"
                            href="https://giphy.com/gifs/hide-sneaky-peekaboo-s43wGfllvH0D1GNn6c"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            View the original GIF on GIPHY
                        </a>.

                    </p>


                </div>


                <div class="thriller-copy">


                    <div class="thriller-file-number">
                        FILE 01
                    </div>


                    <h2>
                        Prediction Errors and Hypervigilance
                    </h2>


                    <p>

                        Viewers continually form expectations about
                        what is hidden, when danger will appear, and
                        what will happen next.

                        Miller, White, and Scrivner describe horror
                        through predictive processing, in which the
                        audience repeatedly forms and revises
                        expectations as new information becomes
                        available (Miller et al., 2024).

                    </p>


                    <p>

                        Psychological thrillers sustain this process
                        by delaying clear answers. A blurry shape,
                        unexplained sound, or partially visible figure
                        may support several possible interpretations.

                        Because the threat remains uncertain, the
                        viewer continues scanning for patterns while
                        remaining alert to new information.

                    </p>


                    <p>

                        <a
                            class="thriller-source"
                            href="https://doi.org/10.1098/rstb.2022.0425"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Read Miller, White, and Scrivner's
                            research on prediction and horror
                        </a>.

                    </p>


                </div>


            </div>


        </section>


        <!-- ================================================= -->
        <!-- FILE 02                                           -->
        <!-- ================================================= -->


        <section class="thriller-section">


            <div class="thriller-section-grid reverse">


                <div class="thriller-copy">


                    <div class="thriller-file-number">
                        FILE 02
                    </div>


                    <h2>
                        Sustaining a “Goldilocks Zone” of Anxiety
                    </h2>


                    <p>

                        Research by media psychologist Keith Bound,
                        summarized by Pint of Science, suggests that
                        carefully hiding potential danger can sustain
                        anxiety without immediately resolving it
                        (Pint of Science, 2024).

                    </p>


                    <p>

                        Instead of producing one brief startle,
                        slow-burn thrillers keep audiences in
                        anticipatory tension. Silence, shadows, and
                        partially revealed threats leave the viewer
                        waiting for more information.

                        The tension remains controlled because the
                        viewer understands that the fictional danger
                        cannot physically enter the viewing space.

                    </p>


                    <p>

                        <a
                            class="thriller-source"
                            href="https://pintofscience.co.uk/more/blog/what-makes-horror-films-scary-according-to-science/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Read the Pint of Science summary of
                            Keith Bound's horror research
                        </a>.

                    </p>


                </div>


                <div class="thriller-media thriller-video">


                    <iframe
                        src="https://www.youtube.com/embed/4CmmKmlXD9I?si=uyXpzG38qvuxP28A"
                        title="A Quiet Place film example illustrating silence and hidden danger"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerpolicy="strict-origin-when-cross-origin"
                        allowfullscreen
                    ></iframe>


                    <p class="thriller-media-caption">

                        Notice how silence and incomplete information
                        extend the suspense. The audience must monitor
                        the scene for small changes instead of waiting
                        for only one sudden jumpscare.

                    </p>


                </div>


            </div>


        </section>


        <!-- ================================================= -->
        <!-- FILE 03                                           -->
        <!-- ================================================= -->


        <section class="thriller-section">


            <div class="thriller-file-number">
                FILE 03
            </div>


            <h2>
                Turning Internal Fears Into Monstrous Spaces
            </h2>


            <p>

                Horror and thriller narratives can transform
                internal or abstract fears into external spaces,
                figures, and situations that audiences can observe
                from a position of safety (Ambrose, 2023).

            </p>


            <p>

                The dark house, locked room, hidden attacker, or
                distorted hallway can give uncertainty a visible
                form. As a mystery gradually develops, viewers can
                confront that fear indirectly and regain a sense of
                control when the threat is finally identified or
                the narrative ends.

            </p>


            <p>

                <a
                    class="thriller-source"
                    href="https://www.proquest.com/dissertations-theses/memory-as-monster-trauma-horror-novels-films-tv/docview/2835773114/se-2"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    View Ambrose's research on trauma, memory, and
                    monstrous spaces in horror
                </a>.

            </p>


        </section>


        <!-- ================================================= -->
        <!-- COMPARISON                                        -->
        <!-- ================================================= -->


        <details class="thriller-cheat-sheet">


            <summary>
                Slasher Brain vs. Thriller Brain
            </summary>


            <div class="thriller-cheat-content">


                <p>

                    <strong>The Slasher Brain:</strong>

                    Slasher fear is organized around immediate,
                    visible danger. Sudden sound, abrupt movement,
                    pursuit, and confrontation compress the time
                    available to react.

                </p>


                <p>

                    <strong>The Thriller Brain:</strong>

                    Thriller fear is organized around sustained
                    uncertainty. Silence, hidden danger, delayed
                    information, and ambiguous clues keep the viewer
                    predicting what may happen next.

                </p>


            </div>


        </details>


        <!-- ================================================= -->
        <!-- CHOICE SUMMARY                                    -->
        <!-- ================================================= -->


        <aside class="thriller-choice-summary">


            <h2>
                What Your Choice Represented
            </h2>


            <p>

                Choosing to hide created an observation-and-
                uncertainty path. Instead of confronting a visible
                threat, the experience asked you to listen, wait,
                and interpret incomplete information.

            </p>


            <p>

                The security feed offered more information without
                providing certainty. Each interruption encouraged
                additional prediction while delaying confirmation
                about what was happening outside the closet.

                This route demonstrates how thriller fear can
                organize tension around waiting, interpretation,
                and the possibility of danger rather than an
                immediate confrontation.

            </p>


        </aside>


        <!-- ================================================= -->
        <!-- OTHER ROUTE                                       -->
        <!-- ================================================= -->


        <div class="thriller-ending">


            <button
                id="trySlasherRoute"
                type="button"
            >
                TRY THE OTHER OPTION:
                GRAB A BAT &amp; GO UPSTAIRS
            </button>
<div
    style="
        margin:18px 0;
        text-align:center;
    "
>
    <button
        id="openStudentDataFromThriller"
        type="button"
        style="
            width:min(760px, 100%);
            padding:15px 24px;
            color:#ff756e;
            background:#100000;
            border:1px solid #ff4b43;
            border-radius:5px;
            font-weight:800;
            letter-spacing:0.08em;
            cursor:pointer;
        "
    >
        CONTINUE TO STUDENT DATA
    </button>
</div>

        </div>


    </main>
`;


document.body.appendChild(
    thrillerResearchPage
);


const trySlasherRoute =
    document.getElementById(
        "trySlasherRoute"
    );
    // ==========================================================
// TRY SLASHER ROUTE
// ==========================================================

trySlasherRoute.addEventListener(
    "click",
    () => {

        fadeToBlack(
            () => {

                // Hide research.
                thrillerResearchPage.style.display =
                    "none";


                // Return to the downstairs experience.
                downstairs.visible =
                    true;


                upstairs.visible =
                    false;


                thrillerClosetGroup.visible =
                    false;


                thrillerPhoneScreen.style.display =
                    "none";


                gameState =
                    "downstairs";


                // Restore the bat.
                hasBat =
                    false;


                if (
                    bat.parent !== downstairs
                ) {

                    downstairs.add(
                        bat
                    );
                }


                if (
                    batHitbox.parent !== downstairs
                ) {

                    downstairs.add(
                        batHitbox
                    );
                }


                // Restore camera.
                camera.position.set(
                    0,
                    1.7,
                    5
                );


                yaw =
                    0;


                pitch =
                    0;


                camera.rotation.y =
                    0;


                camera.rotation.x =
                    0;


                // Restore normal flashlight.
                flashlight.intensity =
                    42;


                flashlight.distance =
                    28;


                // Restore intro choices.
                intro.style.display =
                    "block";


                choices.style.display =
                    "flex";


                hideChoice.style.display =
                    "block";


                batChoice.style.display =
                    "block";


                batChoice.textContent =
                    "GRAB BAT & HEAD UPSTAIRS";


                showStatus(
                    "TRY THE OTHER PATH.",
                    2500
                );

            }
        );

    }
);
// ==========================================================
// REFERENCES BUTTON
// ==========================================================

const openSourcesButton =
    document.createElement("button");


openSourcesButton.type =
    "button";


openSourcesButton.textContent =
    "REFERENCES";


openSourcesButton.className =
    "sources-action-button";


openSourcesButton.style.display =
    "block";


openSourcesButton.style.margin =
    "16px auto 25px";


thrillerResearchPage.appendChild(
    openSourcesButton
);


openSourcesButton.addEventListener(
    "click",
    () => {

        fadeToBlack(
            () => {

                thrillerResearchPage.style.display =
                    "none";


                sourcesPage.style.display =
                    "block";


                sourcesPage.scrollTop =
                    0;


                gameState =
                    "sources";
            }
        );
    }
);
// ==========================================================
// FINAL SOURCES / WORKS CITED PAGE
// ==========================================================

const sourcesPage =
    document.createElement("section");


sourcesPage.setAttribute(
    "aria-label",
    "Sources and works cited"
);


sourcesPage.style.position =
    "fixed";

sourcesPage.style.inset =
    "0";

sourcesPage.style.zIndex =
    "1100";

sourcesPage.style.display =
    "none";

sourcesPage.style.overflowY =
    "auto";

sourcesPage.style.background =
    "linear-gradient(180deg, #100202 0%, #3b0705 55%, #100202 100%)";

sourcesPage.style.color =
    "#f8eeee";

sourcesPage.style.fontFamily =
    "Arial, Helvetica, sans-serif";


sourcesPage.innerHTML = `

    <style>

        .sources-content {
            width:
                min(1000px, calc(100% - 48px));

            margin:
                0 auto;

            padding:
                70px 0;
        }


        .sources-kicker {
            margin-bottom:
                12px;

            color:
                #ff7068;

            font-size:
                0.8rem;

            font-weight:
                800;

            letter-spacing:
                0.22em;

            text-transform:
                uppercase;
        }


        .sources-title {
            margin:
                0 0 16px;

            color:
                white;

            font-size:
                clamp(2.5rem, 6vw, 5rem);

            line-height:
                1;

            text-transform:
                uppercase;

            text-shadow:
                0 0 12px rgba(255,0,0,0.65);
        }


        .sources-intro {
            max-width:
                760px;

            margin-bottom:
                45px;

            color:
                #edcfcc;

            font-size:
                1.05rem;

            line-height:
                1.7;
        }


        .source-entry {
            margin-bottom:
                20px;

            padding:
                24px;

            background:
                rgba(10,0,0,0.58);

            border-left:
                3px solid #ff4a42;

            box-shadow:
                0 12px 35px rgba(0,0,0,0.3);
        }


        .source-number {
            margin-bottom:
                8px;

            color:
                #ff6d65;

            font-size:
                0.76rem;

            font-weight:
                800;

            letter-spacing:
                0.18em;
        }


        .source-entry p {
            margin:
                0;

            color:
                #f4dfdd;

            line-height:
                1.7;
        }


        .source-entry em {
            color:
                #ffffff;
        }


        .source-entry a {
            display:
                inline-block;

            margin-top:
                10px;

            color:
                #ffd0cc;

            font-weight:
                700;

            overflow-wrap:
                anywhere;

            text-decoration:
                underline;

            text-decoration-color:
                #ff6057;

            text-underline-offset:
                4px;
        }


        .source-entry a:hover,
        .source-entry a:focus-visible {
            color:
                white;

            text-shadow:
                0 0 8px red;

            outline:
                none;
        }


        .media-sources {
            margin-top:
                45px;

            padding-top:
                35px;

            border-top:
                1px solid rgba(255,255,255,0.18);
        }


        .media-sources h2 {
            margin-bottom:
                25px;

            color:
                white;
        }


        .sources-actions {
            display:
                flex;

            gap:
                14px;

            flex-wrap:
                wrap;

            justify-content:
                center;

            margin-top:
                55px;
        }


        .sources-action-button {
            padding:
                15px 22px;

            color:
                #ff5d55;

            background:
                #120000;

            border:
                1px solid #ff3730;

            border-radius:
                4px;

            font-weight:
                800;

            letter-spacing:
                0.08em;

            cursor:
                pointer;

            text-shadow:
                0 0 7px red;

            box-shadow:
                0 0 10px rgba(255,0,0,0.6);

            transition:
                all 0.15s ease;
        }


        .sources-action-button:hover,
        .sources-action-button:focus-visible {
            color:
                white;

            background:
                #690000;

            box-shadow:
                0 0 15px red,
                0 0 32px rgba(255,0,0,0.8);

            transform:
                translateY(-2px);

            outline:
                none;
        }


        .sources-action-button:active {
            background:
                #9b0000;

            transform:
                scale(0.97);
        }
.references-section-heading {
    margin: 52px 0 24px;

    color: #ffffff;

    font-size: clamp(1.35rem, 3vw, 2rem);
    text-transform: uppercase;
    letter-spacing: 0.08em;
}


.apa-reference {
    margin: 0 0 24px;

    padding-left: 2rem;
    text-indent: -2rem;

    color: #f1dfdd;

    font-size: 1rem;
    line-height: 1.75;
}


.apa-reference a,
.asset-credit a,
.media-credit a {
    color: #ffd0cc;

    overflow-wrap: anywhere;

    text-decoration: underline;
    text-decoration-color: #ff665d;
    text-underline-offset: 4px;
}


.apa-reference a:hover,
.apa-reference a:focus-visible,
.asset-credit a:hover,
.asset-credit a:focus-visible,
.media-credit a:hover,
.media-credit a:focus-visible {
    color: #ffffff;

    outline: 3px solid #ffffff;
    outline-offset: 3px;
}


.asset-credit,
.media-credit {
    margin: 0 0 22px;
    padding: 20px;

    color: #f1dfdd;
    background: rgba(0, 0, 0, 0.28);

    border-left: 3px solid #8e3b36;

    line-height: 1.7;
}


.asset-credit strong,
.media-credit strong {
    display: block;

    margin-bottom: 7px;

    color: #ff817a;

    text-transform: uppercase;
    letter-spacing: 0.08em;
}
    </style>


    <main class="sources-content">

        <div class="sources-kicker">
            FINAL RESEARCH FILE
        </div>


        <h1 class="sources-title">
            References
        </h1>


        <p class="sources-intro">
            Research, media, and digital assets used throughout
            The Horror Brain.
        </p>


        <h2 class="references-section-heading">
    Research References
</h2>


<p class="apa-reference">
    Ambrose, J. R. (2023).
    <em>
        Memory as monster: Trauma and memory in horror novels,
        films, TV, and videogames
    </em>
    [Doctoral dissertation, Indiana University of Pennsylvania].
    <em>ProQuest Dissertations &amp; Theses Global</em>.
    <a
        href="https://www.proquest.com/docview/2835773114"
        target="_blank"
        rel="noopener noreferrer"
    >
        https://www.proquest.com/docview/2835773114
    </a>
</p>


<p class="apa-reference">
    Martin, G. N. (2019).
    (Why) do you like scary movies? A review of the empirical
    research on psychological responses to horror films.
    <em>Frontiers in Psychology, 10</em>, Article 2298.
    <a
        href="https://doi.org/10.3389/fpsyg.2019.02298"
        target="_blank"
        rel="noopener noreferrer"
    >
        https://doi.org/10.3389/fpsyg.2019.02298
    </a>
</p>


<p class="apa-reference">
    Miller, M., White, B., &amp; Scrivner, C. (2024).
    Surfing uncertainty with screams: Predictive processing,
    error dynamics and horror films.
    <em>
        Philosophical Transactions of the Royal Society B:
        Biological Sciences, 379
    </em>(1895), Article 20220425.
    <a
        href="https://doi.org/10.1098/rstb.2022.0425"
        target="_blank"
        rel="noopener noreferrer"
    >
        https://doi.org/10.1098/rstb.2022.0425
    </a>
</p>


<p class="apa-reference">
    Sophie, S. (2024, January 19).
    What makes horror films scary, according to science?
    <em>Pint of Science</em>.
    <a
        href="https://pintofscience.co.uk/more/blog/what-makes-horror-films-scary-according-to-science/"
        target="_blank"
        rel="noopener noreferrer"
    >
        https://pintofscience.co.uk/more/blog/what-makes-horror-films-scary-according-to-science/
    </a>
</p>


<h2 class="references-section-heading">
    Audience Commentary
</h2>


<p class="apa-reference">
    u/akurtz6. (2024, June).
    Why do you think we love horror so much?
    [Online forum post]. <em>Reddit</em>.
    <a
        href="https://www.reddit.com/r/horror/comments/1dal6ju/why_do_you_think_we_love_horror_so_much/"
        target="_blank"
        rel="noopener noreferrer"
    >
        https://www.reddit.com/r/horror/comments/1dal6ju/why_do_you_think_we_love_horror_so_much/
    </a>
</p>


<section class="media-sources">

    <h2 class="references-section-heading">
        Media Credits
    </h2>


    <article class="media-credit">

        <strong>
            Slasher Video
        </strong>

        Video example embedded in the Slasher Brain research page.

        <a
            href="https://www.youtube.com/embed/TGkxKC2ziCI?si=3MludbP7sOcyCxSi"
            target="_blank"
            rel="noopener noreferrer"
        >
            Open the Slasher video
        </a>.

    </article>


    <article class="media-credit">

        <strong>
            Slasher GIF
        </strong>

        Looping scene from the 1978 film <em>Halloween</em>,
        embedded through GIPHY.

        <a
            href="https://giphy.com/gifs/halloween-laurie-strode-1978-QBH4pcJAjGODC"
            target="_blank"
            rel="noopener noreferrer"
        >
            View the Slasher GIF on GIPHY
        </a>.

    </article>


    <article class="media-credit">

        <strong>
            Thriller Video
        </strong>

        Video example from <em>A Quiet Place</em>, embedded in
        the Thriller Brain research page.

        <a
            href="https://www.youtube.com/embed/4CmmKmlXD9I?si=uyXpzG38qvuxP28A"
            target="_blank"
            rel="noopener noreferrer"
        >
            Open the Thriller video
        </a>.

    </article>


    <article class="media-credit">

        <strong>
            Thriller GIF
        </strong>

        Hiding-themed animated GIF embedded through GIPHY.

        <a
            href="https://giphy.com/gifs/hide-sneaky-peekaboo-s43wGfllvH0D1GNn6c"
            target="_blank"
            rel="noopener noreferrer"
        >
            View the Thriller GIF on GIPHY
        </a>.

    </article>

</section>


<section class="asset-sources">

    <h2 class="references-section-heading">
        3D Asset Credits
    </h2>


    <article class="asset-credit">

        <strong>
            Haven Sofa
        </strong>

        <em>haven-sofa.glb</em>. Innerscene.

        <a
            href="https://www.innerscene.com/v/7PBRxYN3dFkdVP8raSvhIl"
            target="_blank"
            rel="noopener noreferrer"
        >
            View the Haven Sofa 3D model on Innerscene
        </a>.

    </article>


    <article class="asset-credit">

        <strong>
            Straight Clothing Rack
        </strong>

        <em>
            straight-clothing-rack-original-retail-fixture.glb
        </em>.
        Innerscene.

        <a
            href="https://www.innerscene.com/v/4lJEX8PDaDClwTlN48L5u3"
            target="_blank"
            rel="noopener noreferrer"
        >
            View the Clothing Rack 3D model on Innerscene
        </a>.

    </article>


    <article class="asset-credit">

        <strong>
            Hanging Closet Organizer
        </strong>

        <em>
            hanging-closet-organiser-with-6-shelves-on-a-rail.glb
        </em>.
        Innerscene.

        <a
            href="https://www.innerscene.com/v/Zvjwml7XSWYteU2clbA0Q"
            target="_blank"
            rel="noopener noreferrer"
        >
            View the Closet Organizer 3D model on Innerscene
        </a>.

    </article>

</section>


        <div class="sources-actions">
    <button
        id="referencesReturnHome"
        class="sources-action-button"
        type="button"
    >
        RETURN HOME
    </button>

    <button
        id="restartExperience"
        class="sources-action-button"
        type="button"
    >
        RESTART EXPERIENCE
    </button>
</div>

    </main>
`;


document.body.appendChild(
    sourcesPage
);

// ==========================================================
// PAGE 4: STUDENT DATA
// ==========================================================
const studentSurveyData = {

    totalResponses: 5,

    survivalChoice: {
        hide: 4,
        confront: 1
    },

    scareType: {
        jumpScares: 2,
        slowBurn: 1,
        both: 1,
        neither: 1
    },

    hiddenThreatReaction: {
        predictionFocused: 3,
        lookedAway: 2
    },

    physicalReaction: {
        flinching: 3,
        chills: 1,
        tension: 1
    },

    safeStressRatings: [
        3,
        5,
        5,
        3,
        2
    ]

};

 const studentDataPage =
    document.createElement("section");

studentDataPage.setAttribute(
    "aria-label",
    "Student response data"
);

studentDataPage.style.position = "fixed";
studentDataPage.style.inset = "0";
studentDataPage.style.zIndex = "1100";
studentDataPage.style.display = "none";
studentDataPage.style.overflowX = "hidden";
studentDataPage.style.overflowY = "auto";
studentDataPage.style.touchAction = "pan-y";
studentDataPage.style.background =
    "linear-gradient(180deg, #080808 0%, #260403 55%, #080808 100%)";
studentDataPage.style.color = "#f8eeee";
studentDataPage.style.fontFamily =
    "Arial, Helvetica, sans-serif";

studentDataPage.innerHTML = `
    <main
        style="
            width:min(900px, calc(100% - 48px));
            margin:0 auto;
            padding:60px 0 90px;
        "
    >
        <p
            style="
                margin:0 0 12px;
                color:#ff6860;
                font-size:0.78rem;
                font-weight:800;
                letter-spacing:0.22em;
                text-transform:uppercase;
            "
        >
            Classroom Survey
        </p>

        <h1
            style="
                margin:0 0 24px;
                color:#ffffff;
                font-size:clamp(2.5rem, 8vw, 5rem);
                line-height:0.95;
                text-transform:uppercase;
                text-shadow:0 0 18px rgba(255,0,0,0.42);
            "
        >
            Student Data
        </h1>

        <p
            style="
                max-width:760px;
                margin:0 0 40px;
                color:#ead9d7;
                font-size:1.08rem;
                line-height:1.75;
            "
        >
            This small classroom survey explores how students
            respond to different types of horror, including
            immediate danger, suspense, hidden threats, and
            feelings of controlled stress.
        </p>

        <div
            style="
                max-width:760px;
                margin:0 0 32px;
                padding:14px 18px;
                color:#ff8b85;
                background:rgba(255, 104, 96, 0.08);
                border:1px solid rgba(255, 104, 96, 0.35);
                border-radius:6px;
                font-size:0.82rem;
                font-weight:800;
                letter-spacing:0.16em;
                text-transform:uppercase;
            "
        >
            DATA COLLECTION IN PROGRESS
        </div>

        <section
            aria-labelledby="aboutSurveyHeading"
            style="
                max-width:760px;
                padding:24px;
                background:rgba(0, 0, 0, 0.35);
                border:1px solid rgba(255, 104, 96, 0.3);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                01 · About the Survey
            </p>

            <h2
                id="aboutSurveyHeading"
                style="
                    margin:0 0 18px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                An Original Look at Audience Responses
            </h2>

            <p
                style="
                    margin:0;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.75;
                "
            >
                As an original primary source for The Horror Brain,
                I collected anonymous student responses about horror
                and suspense. The questions explore how participants
                imagine responding to a threat, which scare techniques
                affect them most, how they react when a threat remains
                hidden, and how they describe their physical responses
                to fear.
            </p>
        </section>

        <section
            aria-labelledby="currentResponsesHeading"
            style="
                max-width:760px;
                margin-top:24px;
                margin-bottom:24px;
                padding:24px;
                background:rgba(0, 0, 0, 0.35);
                border:1px solid rgba(255, 104, 96, 0.3);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                02 · Current Responses
            </p>

            <h2
                id="currentResponsesHeading"
                style="
                    margin:0 0 16px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                ${studentSurveyData.totalResponses} Anonymous Responses
            </h2>

            <p
                style="
                    margin:0;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.7;
                "
            >
                The results below represent the responses collected
                so far. Because data collection is still in progress,
                the totals, percentages, and patterns discussed on
                this page may change as additional responses are added.
            </p>
        </section>
                <section
            aria-labelledby="survivalChoiceHeading"
            style="
                max-width:760px;
                padding:24px;
                background:rgba(0, 0, 0, 0.35);
                border:1px solid rgba(255, 104, 96, 0.3);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                03 · What Would You Do?
            </p>

            <h2
                id="survivalChoiceHeading"
                style="
                    margin:0 0 24px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                Facing an Immediate Threat
            </h2>

            <div style="margin-bottom:26px;">
                <div
                    style="
                        display:flex;
                        justify-content:space-between;
                        gap:20px;
                        align-items:flex-end;
                        margin-bottom:8px;
                    "
                >
                    <div>
                        <strong
                            style="
                                color:#ffffff;
                                font-size:1.05rem;
                            "
                        >
                            HIDE &amp; STAY SILENT
                        </strong>

                        <div
                            style="
                                margin-top:4px;
                                color:#cbbbbb;
                                font-size:0.9rem;
                            "
                        >
                            ${studentSurveyData.survivalChoice.hide}
                            of ${studentSurveyData.totalResponses}
                            responses
                        </div>
                    </div>

                    <strong
                        style="
                            color:#ff6860;
                            font-size:2rem;
                        "
                    >
                        ${Math.round(
                            studentSurveyData.survivalChoice.hide /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </strong>
                </div>

                <div
                    aria-hidden="true"
                    style="
                        height:10px;
                        overflow:hidden;
                        background:#301415;
                        border-radius:999px;
                    "
                >
                    <div
                        style="
                            width:${Math.round(
                                studentSurveyData.survivalChoice.hide /
                                studentSurveyData.totalResponses * 100
                            )}%;
                            height:100%;
                            background:#ff6860;
                            border-radius:999px;
                        "
                    ></div>
                </div>
            </div>

            <div>
                <div
                    style="
                        display:flex;
                        justify-content:space-between;
                        gap:20px;
                        align-items:flex-end;
                        margin-bottom:8px;
                    "
                >
                    <div>
                        <strong
                            style="
                                color:#ffffff;
                                font-size:1.05rem;
                            "
                        >
                            GRAB PROTECTION &amp; CONFRONT THE NOISE
                        </strong>

                        <div
                            style="
                                margin-top:4px;
                                color:#cbbbbb;
                                font-size:0.9rem;
                            "
                        >
                            ${studentSurveyData.survivalChoice.confront}
                            of ${studentSurveyData.totalResponses}
                            responses
                        </div>
                    </div>

                    <strong
                        style="
                            color:#ff6860;
                            font-size:2rem;
                        "
                    >
                        ${Math.round(
                            studentSurveyData.survivalChoice.confront /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </strong>
                </div>

                <div
                    aria-hidden="true"
                    style="
                        height:10px;
                        overflow:hidden;
                        background:#301415;
                        border-radius:999px;
                    "
                >
                    <div
                        style="
                            width:${Math.round(
                                studentSurveyData.survivalChoice.confront /
                                studentSurveyData.totalResponses * 100
                            )}%;
                            height:100%;
                            background:#9b3734;
                            border-radius:999px;
                        "
                    ></div>
                </div>
            </div>

            <p
                style="
                    margin:24px 0 0;
                    padding-top:18px;
                    border-top:1px solid rgba(255,255,255,0.12);
                    color:#cbbbbb;
                    font-size:0.95rem;
                    line-height:1.6;
                "
            >
                Concealment was the most common hypothetical
                response in the current sample.
            </p>
        </section>

        <section
            aria-labelledby="scareTypeHeading"
            style="
                max-width:760px;
                margin-top:24px;
                padding:24px;
                background:rgba(0, 0, 0, 0.35);
                border:1px solid rgba(255, 104, 96, 0.3);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                04 · What Kind of Scare Affects You Most?
            </p>

            <h2
                id="scareTypeHeading"
                style="
                    margin:0 0 24px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                Different Techniques, Different Reactions
            </h2>

            <div style="margin-bottom:22px;">
                <div
                    style="
                        display:flex;
                        justify-content:space-between;
                        gap:20px;
                        align-items:flex-end;
                        margin-bottom:8px;
                    "
                >
                    <div>
                        <strong style="color:#ffffff; font-size:1.05rem;">
                            JUMP SCARES &amp; LOUD AUDIO
                        </strong>

                        <div style="margin-top:4px; color:#cbbbbb; font-size:0.9rem;">
                            ${studentSurveyData.scareType.jumpScares}
                            of ${studentSurveyData.totalResponses}
                            responses
                        </div>
                    </div>

                    <strong style="color:#ff6860; font-size:2rem;">
                        ${Math.round(
                            studentSurveyData.scareType.jumpScares /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </strong>
                </div>

                <div
                    aria-hidden="true"
                    style="
                        height:10px;
                        overflow:hidden;
                        background:#301415;
                        border-radius:999px;
                    "
                >
                    <div
                        style="
                            width:${Math.round(
                                studentSurveyData.scareType.jumpScares /
                                studentSurveyData.totalResponses * 100
                            )}%;
                            height:100%;
                            background:#ff6860;
                            border-radius:999px;
                        "
                    ></div>
                </div>
            </div>

            <div style="margin-bottom:22px;">
                <div
                    style="
                        display:flex;
                        justify-content:space-between;
                        gap:20px;
                        align-items:flex-end;
                        margin-bottom:8px;
                    "
                >
                    <div>
                        <strong style="color:#ffffff; font-size:1.05rem;">
                            SLOW-BURN SUSPENSE &amp; HIDDEN THREATS
                        </strong>

                        <div style="margin-top:4px; color:#cbbbbb; font-size:0.9rem;">
                            ${studentSurveyData.scareType.slowBurn}
                            of ${studentSurveyData.totalResponses}
                            responses
                        </div>
                    </div>

                    <strong style="color:#ff6860; font-size:2rem;">
                        ${Math.round(
                            studentSurveyData.scareType.slowBurn /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </strong>
                </div>

                <div
                    aria-hidden="true"
                    style="
                        height:10px;
                        overflow:hidden;
                        background:#301415;
                        border-radius:999px;
                    "
                >
                    <div
                        style="
                            width:${Math.round(
                                studentSurveyData.scareType.slowBurn /
                                studentSurveyData.totalResponses * 100
                            )}%;
                            height:100%;
                            background:#9b3734;
                            border-radius:999px;
                        "
                    ></div>
                </div>
            </div>

            <div
                style="
                    display:grid;
                    grid-template-columns:repeat(2, minmax(0, 1fr));
                    gap:12px;
                    margin-top:24px;
                "
            >
                <div
                    style="
                        padding:16px;
                        background:rgba(255,255,255,0.04);
                        border:1px solid rgba(255,255,255,0.1);
                        border-radius:6px;
                    "
                >
                    <div style="color:#ff6860; font-size:1.5rem; font-weight:800;">
                        ${Math.round(
                            studentSurveyData.scareType.both /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </div>

                    <div style="margin-top:4px; color:#ffffff; font-weight:700;">
                        BOTH EQUALLY
                    </div>

                    <div style="margin-top:3px; color:#cbbbbb; font-size:0.85rem;">
                        ${studentSurveyData.scareType.both}
                        of ${studentSurveyData.totalResponses}
                    </div>
                </div>

                <div
                    style="
                        padding:16px;
                        background:rgba(255,255,255,0.04);
                        border:1px solid rgba(255,255,255,0.1);
                        border-radius:6px;
                    "
                >
                    <div style="color:#ff6860; font-size:1.5rem; font-weight:800;">
                        ${Math.round(
                            studentSurveyData.scareType.neither /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </div>

                    <div style="margin-top:4px; color:#ffffff; font-weight:700;">
                        NEITHER
                    </div>

                    <div style="margin-top:3px; color:#cbbbbb; font-size:0.85rem;">
                        ${studentSurveyData.scareType.neither}
                        of ${studentSurveyData.totalResponses}
                    </div>
                </div>
            </div>
        </section>
                <section
            aria-labelledby="hiddenThreatHeading"
            style="
                max-width:760px;
                margin-top:24px;
                padding:24px;
                background:rgba(0, 0, 0, 0.35);
                border:1px solid rgba(255, 104, 96, 0.3);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                05 · When the Threat Is Hidden
            </p>

            <h2
                id="hiddenThreatHeading"
                style="
                    margin:0 0 24px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                Waiting Changes the Response
            </h2>

            <div style="margin-bottom:26px;">
                <div
                    style="
                        display:flex;
                        justify-content:space-between;
                        gap:20px;
                        align-items:flex-end;
                        margin-bottom:8px;
                    "
                >
                    <div>
                        <strong style="color:#ffffff; font-size:1.05rem;">
                            PREDICTION-FOCUSED
                        </strong>

                        <div
                            style="
                                margin-top:4px;
                                color:#cbbbbb;
                                font-size:0.9rem;
                            "
                        >
                            ${studentSurveyData.hiddenThreatReaction.predictionFocused}
                            of ${studentSurveyData.totalResponses}
                            responses
                        </div>
                    </div>

                    <strong style="color:#ff6860; font-size:2rem;">
                        ${Math.round(
                            studentSurveyData.hiddenThreatReaction.predictionFocused /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </strong>
                </div>

                <div
                    aria-hidden="true"
                    style="
                        height:10px;
                        overflow:hidden;
                        background:#301415;
                        border-radius:999px;
                    "
                >
                    <div
                        style="
                            width:${Math.round(
                                studentSurveyData.hiddenThreatReaction.predictionFocused /
                                studentSurveyData.totalResponses * 100
                            )}%;
                            height:100%;
                            background:#ff6860;
                            border-radius:999px;
                        "
                    ></div>
                </div>
            </div>

            <div>
                <div
                    style="
                        display:flex;
                        justify-content:space-between;
                        gap:20px;
                        align-items:flex-end;
                        margin-bottom:8px;
                    "
                >
                    <div>
                        <strong style="color:#ffffff; font-size:1.05rem;">
                            STRESSED ENOUGH TO LOOK AWAY
                        </strong>

                        <div
                            style="
                                margin-top:4px;
                                color:#cbbbbb;
                                font-size:0.9rem;
                            "
                        >
                            ${studentSurveyData.hiddenThreatReaction.lookedAway}
                            of ${studentSurveyData.totalResponses}
                            responses
                        </div>
                    </div>

                    <strong style="color:#ff6860; font-size:2rem;">
                        ${Math.round(
                            studentSurveyData.hiddenThreatReaction.lookedAway /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </strong>
                </div>

                <div
                    aria-hidden="true"
                    style="
                        height:10px;
                        overflow:hidden;
                        background:#301415;
                        border-radius:999px;
                    "
                >
                    <div
                        style="
                            width:${Math.round(
                                studentSurveyData.hiddenThreatReaction.lookedAway /
                                studentSurveyData.totalResponses * 100
                            )}%;
                            height:100%;
                            background:#9b3734;
                            border-radius:999px;
                        "
                    ></div>
                </div>
            </div>

            <p
                style="
                    margin:24px 0 0;
                    padding-top:18px;
                    border-top:1px solid rgba(255,255,255,0.12);
                    color:#cbbbbb;
                    font-size:0.95rem;
                    line-height:1.6;
                "
            >
                Most respondents described focusing closely on
                what might happen next when the threat remained hidden.
            </p>
        </section>
            
         <section
            aria-labelledby="safeStressHeading"
            style="
                max-width:760px;
                margin-top:24px;
                padding:24px;
                background:rgba(0, 0, 0, 0.35);
                border:1px solid rgba(255, 104, 96, 0.3);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                06 · Horror as Safe Stress
            </p>

            <h2
                id="safeStressHeading"
                style="
                    margin:0 0 22px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                Can Fear Feel Controlled?
            </h2>

            <div
                style="
                    padding:26px;
                    text-align:center;
                    background:rgba(255, 104, 96, 0.07);
                    border:1px solid rgba(255, 104, 96, 0.18);
                    border-radius:6px;
                "
            >
                <div
                    style="
                        color:#ff6860;
                        font-size:clamp(3rem, 8vw, 4.5rem);
                        font-weight:900;
                        line-height:1;
                    "
                >
                    ${
                        (
                            studentSurveyData.safeStressRatings.reduce(
                                (total, rating) => total + rating,
                                0
                            ) /
                            studentSurveyData.safeStressRatings.length
                        ).toFixed(1)
                    } / 5
                </div>

                <div
                    style="
                        margin-top:10px;
                        color:#ffffff;
                        font-size:0.85rem;
                        font-weight:800;
                        letter-spacing:0.16em;
                        text-transform:uppercase;
                    "
                >
                    Average Agreement
                </div>
            </div>

            <div
                style="
                    margin-top:18px;
                    padding:16px;
                    text-align:center;
                    background:rgba(255,255,255,0.04);
                    border-radius:6px;
                "
            >
                <span
                    style="
                        color:#cbbbbb;
                        font-size:0.9rem;
                    "
                >
                    Current ratings
                </span>

                <div
                    style="
                        margin-top:6px;
                        color:#ffffff;
                        font-size:1.15rem;
                        font-weight:700;
                        letter-spacing:0.12em;
                    "
                >
                    ${studentSurveyData.safeStressRatings.join(" · ")}
                </div>
            </div>

            <p
                style="
                    margin:20px 0 0;
                    color:#cbbbbb;
                    font-size:0.95rem;
                    line-height:1.65;
                "
            >
                Students rated how strongly they agreed that horror
                can provide a safe way to experience stress or
                adrenaline.
            </p>
        </section>

                       <section
            aria-labelledby="physicalReactionHeading"
            style="
                max-width:760px;
                margin-top:24px;
                padding:24px;
                background:rgba(0, 0, 0, 0.35);
                border:1px solid rgba(255, 104, 96, 0.3);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                07 · Physical Reactions
            </p>

            <h2
                id="physicalReactionHeading"
                style="
                    margin:0 0 24px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                Fear Shows Up in the Body
            </h2>

            <div
                style="
                    display:grid;
                    grid-template-columns:repeat(
                        auto-fit,
                        minmax(180px, 1fr)
                    );
                    gap:12px;
                "
            >
                <div
                    style="
                        padding:20px;
                        background:rgba(255,104,96,0.08);
                        border:1px solid rgba(255,104,96,0.22);
                        border-radius:6px;
                    "
                >
                    <div
                        style="
                            color:#ff6860;
                            font-size:2rem;
                            font-weight:900;
                        "
                    >
                        ${Math.round(
                            studentSurveyData.physicalReaction.flinching /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </div>

                    <div
                        style="
                            margin-top:6px;
                            color:#ffffff;
                            font-size:0.95rem;
                            font-weight:800;
                        "
                    >
                        JUMPING / FLINCHING
                    </div>

                    <div
                        style="
                            margin-top:5px;
                            color:#cbbbbb;
                            font-size:0.85rem;
                        "
                    >
                        ${studentSurveyData.physicalReaction.flinching}
                        of ${studentSurveyData.totalResponses}
                    </div>
                </div>

                <div
                    style="
                        padding:20px;
                        background:rgba(255,255,255,0.04);
                        border:1px solid rgba(255,255,255,0.1);
                        border-radius:6px;
                    "
                >
                    <div
                        style="
                            color:#ff6860;
                            font-size:2rem;
                            font-weight:900;
                        "
                    >
                        ${Math.round(
                            studentSurveyData.physicalReaction.chills /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </div>

                    <div
                        style="
                            margin-top:6px;
                            color:#ffffff;
                            font-size:0.95rem;
                            font-weight:800;
                        "
                    >
                        SWEATY PALMS / CHILLS
                    </div>

                    <div
                        style="
                            margin-top:5px;
                            color:#cbbbbb;
                            font-size:0.85rem;
                        "
                    >
                        ${studentSurveyData.physicalReaction.chills}
                        of ${studentSurveyData.totalResponses}
                    </div>
                </div>

                <div
                    style="
                        padding:20px;
                        background:rgba(255,255,255,0.04);
                        border:1px solid rgba(255,255,255,0.1);
                        border-radius:6px;
                    "
                >
                    <div
                        style="
                            color:#ff6860;
                            font-size:2rem;
                            font-weight:900;
                        "
                    >
                        ${Math.round(
                            studentSurveyData.physicalReaction.tension /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </div>

                    <div
                        style="
                            margin-top:6px;
                            color:#ffffff;
                            font-size:0.95rem;
                            font-weight:800;
                        "
                    >
                        TENSING / HOLDING BREATH
                    </div>

                    <div
                        style="
                            margin-top:5px;
                            color:#cbbbbb;
                            font-size:0.85rem;
                        "
                    >
                        ${studentSurveyData.physicalReaction.tension}
                        of ${studentSurveyData.totalResponses}
                    </div>
                </div>
            </div>

            <p
                style="
                    margin:20px 0 0;
                    color:#cbbbbb;
                    font-size:0.95rem;
                    line-height:1.65;
                "
            >
                Jumping or flinching was the most commonly reported
                physical reaction in the current responses.
            </p>
        </section>
         <section
            aria-labelledby="memorableMomentsHeading"
            style="
                max-width:760px;
                margin-top:24px;
                padding:24px;
                background:rgba(0, 0, 0, 0.35);
                border:1px solid rgba(255, 104, 96, 0.3);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                08 · Memorable Horror Moments
            </p>

            <h2
                id="memorableMomentsHeading"
                style="
                    margin:0 0 18px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                Which Horror Moments Stayed With Viewers?
            </h2>

            <p
                style="
                    margin:0 0 18px;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.7;
                "
            >
                In their open-ended responses, students mentioned
                memorable moments from films including
                <em>It</em>, <em>The Ring</em>, <em>Scream</em>,
                and <em>Cobweb</em>.
            </p>

            <p
                style="
                    margin:0 0 18px;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.7;
                "
            >
                The responses included moments involving unexpected
                appearances, suspense before a revelation, threatening
                events in ordinary or plausible settings, and memorable
                moments of violence.
            </p>

            <p
                style="
                    margin:0 0 20px;
                    padding:18px;
                    background:rgba(255, 104, 96, 0.08);
                    border-left:3px solid #ff6860;
                    color:#ffffff;
                    font-size:1.05rem;
                    line-height:1.7;
                "
            >
                <strong>One response pattern stood out:</strong>
                two of the five respondents independently mentioned
                the same basement scene from <em>Scream</em>. It was
                the only specific scene repeated across the current
                open-ended responses.
            </p>

            <p
                style="
                    margin:0;
                    padding-top:18px;
                    border-top:1px solid rgba(255,255,255,0.12);
                    color:#cbbbbb;
                    font-size:0.98rem;
                    line-height:1.7;
                "
            >
                These responses suggest that memorable horror does not
                depend on only one technique. Different viewers recalled
                sudden scares, sustained suspense, threatening situations,
                and intense moments for different reasons.
            </p>
        </section>
                <section
            aria-labelledby="responsesSuggestHeading"
            style="
                max-width:760px;
                margin-top:24px;
                padding:28px;
                background:rgba(0, 0, 0, 0.45);
                border:1px solid rgba(255, 104, 96, 0.4);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                09 · What the Responses Suggest
            </p>

            <h2
                id="responsesSuggestHeading"
                style="
                    margin:0 0 18px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                Fear Does Not Create Just One Kind of Response
            </h2>

            <p
                style="
                    margin:0 0 18px;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.75;
                "
            >
                One of the clearest patterns in the current responses
                is that choosing what to do during a frightening
                situation is not necessarily the same as identifying
                which horror technique feels most effective.
            </p>

            <p
                style="
                    margin:0 0 18px;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.75;
                "
            >
                Four out of five respondents chose to hide rather than
                confront the threat. However, jump scares and loud audio
                spikes were still the most commonly selected individual
                scare trigger, chosen by two of the five respondents.
                This suggests that a viewer's imagined survival strategy
                may not perfectly match the technique that affects that
                viewer most.
            </p>

            <p
                style="
                    margin:0 0 18px;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.75;
                "
            >
                The hidden-threat responses add another layer to this
                comparison. Three of the five respondents described
                becoming highly focused on predicting what would happen
                next when a threat could not be seen. This pattern can
                be considered alongside the Thriller Brain research on
                uncertainty, anticipation, and continued prediction.
            </p>

            <p
                style="
                    margin:0;
                    padding:20px;
                    background:rgba(255, 104, 96, 0.08);
                    border-left:3px solid #ff6860;
                    color:#ffffff;
                    font-size:1.05rem;
                    line-height:1.75;
                "
            >
                <strong>What this adds to The Horror Brain:</strong>
                the current responses support exploring fear as a varied
                experience rather than a single reaction. Immediate
                scares, anticipation, behavioral choices, and physical
                reactions can overlap without affecting every viewer in
                exactly the same way.
            </p>
        </section>
                <section
            aria-labelledby="resultsNoteHeading"
            style="
                max-width:760px;
                margin-top:24px;
                padding:28px;
                background:rgba(0, 0, 0, 0.35);
                border:1px solid rgba(255, 104, 96, 0.3);
                border-left:4px solid #ff6860;
                border-radius:6px;
            "
        >
            <p
                style="
                    margin:0 0 8px;
                    color:#ff6860;
                    font-size:0.78rem;
                    font-weight:800;
                    letter-spacing:0.18em;
                    text-transform:uppercase;
                "
            >
                10 · A Note About These Results
            </p>

            <h2
                id="resultsNoteHeading"
                style="
                    margin:0 0 18px;
                    color:#ffffff;
                    font-size:1.5rem;
                "
            >
                This Is an Exploratory Snapshot
            </h2>

            <p
                style="
                    margin:0 0 16px;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.75;
                "
            >
                These results come from a small convenience sample
                that currently includes
                <strong style="color:#ffffff;">
                    ${studentSurveyData.totalResponses} anonymous responses.
                </strong>
                The survey was created as an original primary source
                for this project to explore how a small group of viewers
                describes its reactions to horror and suspense.
            </p>

            <p
                style="
                    margin:0 0 16px;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.75;
                "
            >
                The responses are self-reported, which means they
                describe what participants remember, notice, or believe
                about their own reactions rather than directly measuring
                physiological or neurological responses.
            </p>

            <p
                style="
                    margin:0 0 20px;
                    color:#ead9d7;
                    font-size:1.05rem;
                    line-height:1.75;
                "
            >
                Because the current sample is small, these results
                should not be treated as representative of all horror
                audiences. Instead, they provide exploratory data that
                can be considered alongside the published research and
                the interactive choices in The Horror Brain.
            </p>

            <p
                style="
                    margin:0;
                    padding:18px;
                    background:rgba(255, 104, 96, 0.08);
                    border-left:3px solid #ff6860;
                    color:#ffffff;
                    font-size:1rem;
                    line-height:1.7;
                "
            >
                <strong>Data collection is still in progress.</strong>
                The percentages and interpretation on this page may
                change if additional responses are added.
            </p>
        </section>
                <nav
            aria-label="Student Data navigation"
            style="
                max-width:760px;
                margin-top:36px;
                padding-top:28px;
                border-top:1px solid rgba(255,255,255,0.14);
                display:flex;
                flex-wrap:wrap;
                gap:14px;
            "
        >
            <button
                id="studentDataReturnHome"
                type="button"
                onmouseenter="
    this.style.background='#a20d0d';
    this.style.boxShadow='0 0 14px rgba(255,50,50,0.8), 0 0 30px rgba(255,0,0,0.5)';
    this.style.transform='translateY(-2px)';
"
onmouseleave="
    this.style.background='#6d0808';
    this.style.boxShadow='0 0 10px rgba(255,0,0,0.25)';
    this.style.transform='translateY(0)';
"
                style="
    flex:1 1 220px;
    padding:15px 22px;
    color:#ffffff;
    background:#6d0808;
    border:1px solid #ff5555;
    border-radius:4px;
    font-weight:800;
    letter-spacing:0.08em;
    cursor:pointer;
    box-shadow:0 0 10px rgba(255,0,0,0.25);
    transition:
        background 0.2s ease,
        box-shadow 0.2s ease,
        transform 0.2s ease;
         "
            >
                RETURN HOME
            </button>

            <button
                id="studentDataContinueReferences"
                type="button"
                onmouseenter="
    this.style.background='#a20d0d';
    this.style.boxShadow='0 0 14px rgba(255,50,50,0.8), 0 0 30px rgba(255,0,0,0.5)';
    this.style.transform='translateY(-2px)';
"
onmouseleave="
    this.style.background='#6d0808';
    this.style.boxShadow='0 0 10px rgba(255,0,0,0.25)';
    this.style.transform='translateY(0)';
"
                style="
    flex:1 1 260px;
    padding:15px 22px;
    color:#ffffff;
    background:#6d0808;
    border:1px solid #ff5555;
    border-radius:4px;
    font-weight:800;
    letter-spacing:0.08em;
    cursor:pointer;
    box-shadow:0 0 10px rgba(255,0,0,0.25);
    transition:
        background 0.2s ease,
        box-shadow 0.2s ease,
        transform 0.2s ease;
"
            >
                CONTINUE TO REFERENCES →
            </button>
        </nav>
    </main>
`;

document.body.appendChild(
    studentDataPage
);

function showStudentDataPage() {
    slasherResearchPage.style.display = "none";
    thrillerResearchPage.style.display = "none";
    sourcesPage.style.display = "none";

    studentDataPage.style.display = "block";
    studentDataPage.style.overflowY = "auto";
    studentDataPage.style.touchAction = "pan-y";
    studentDataPage.scrollTop = 0;

    gameState = "studentData";
}
// ==========================================================
// STUDENT DATA NAVIGATION
// ==========================================================
const studentDataReturnHome =
    document.getElementById(
        "studentDataReturnHome"
    );

const studentDataContinueReferences =
    document.getElementById(
        "studentDataContinueReferences"
    );

// ----------------------------------------------------------
// STUDENT DATA -> HOME
// ----------------------------------------------------------
studentDataReturnHome.addEventListener(
    "click",
    () => {
        fadeToBlack(
            () => {
                studentDataPage.style.display =
                    "none";

                sourcesPage.style.display =
                    "none";

                openingScreen.style.display =
                    "block";

                openingScreen.scrollTop =
                    0;

                intro.style.display =
                    "none";

                choices.style.display =
                    "none";

                gameState =
                    "home";
            }
        );
    }
);

// ----------------------------------------------------------
// STUDENT DATA -> REFERENCES
// ----------------------------------------------------------
studentDataContinueReferences.addEventListener(
    "click",
    () => {
        fadeToBlack(
            () => {
                studentDataPage.style.display =
                    "none";

                sourcesPage.style.display =
                    "block";

                sourcesPage.scrollTop =
                    0;

                gameState =
                    "sources";
            }
        );
    }
);
// ==========================================================
// CURRENT SURVEY DATA
//
// Update only these values if more responses are collected.
// Everything displayed below recalculates automatically.
// ==========================================================



// ==========================================================
// DATA HELPERS
// ==========================================================

function getSurveyPercent(
    value
) {

    if (
        studentSurveyData.totalResponses <= 0
    ) {

        return 0;
    }


    return Math.round(
        value /
        studentSurveyData.totalResponses *
        100
    );
}


function getSurveyAverage(
    values
) {

    if (
        !Array.isArray(values) ||
        values.length === 0
    ) {

        return "0.0";
    }


    const total =
        values.reduce(
            (
                sum,
                value
            ) => {

                return sum + value;

            },
            0
        );


    return (
        total /
        values.length
    ).toFixed(
        1
    );
}


const hidePercent =
    getSurveyPercent(
        studentSurveyData.survivalChoice.hide
    );


const confrontPercent =
    getSurveyPercent(
        studentSurveyData.survivalChoice.confront
    );


const jumpScarePercent =
    getSurveyPercent(
        studentSurveyData.scareType.jumpScares
    );


const slowBurnPercent =
    getSurveyPercent(
        studentSurveyData.scareType.slowBurn
    );


const bothPercent =
    getSurveyPercent(
        studentSurveyData.scareType.both
    );


const neitherPercent =
    getSurveyPercent(
        studentSurveyData.scareType.neither
    );


const predictionPercent =
    getSurveyPercent(
        studentSurveyData
            .hiddenThreatReaction
            .predictionFocused
    );


const lookedAwayPercent =
    getSurveyPercent(
        studentSurveyData
            .hiddenThreatReaction
            .lookedAway
    );


const flinchingPercent =
    getSurveyPercent(
        studentSurveyData.physicalReaction.flinching
    );


const chillsPercent =
    getSurveyPercent(
        studentSurveyData.physicalReaction.chills
    );


const tensionPercent =
    getSurveyPercent(
        studentSurveyData.physicalReaction.tension
    );



const restartExperience =
    document.getElementById(
        "restartExperience"
    );
    const referencesReturnHome =
    document.getElementById(
        "referencesReturnHome"
    );
    // ==========================================================
// RESTART FROM SOURCES
// ==========================================================

restartExperience.addEventListener(
    "click",
    () => {

        fadeToBlack(
            () => {

                sourcesPage.style.display =
                    "none";


                thrillerResearchPage.style.display =
                    "none";


                thrillerChoiceLogged.style.display =
                    "none";


                slasherResearchPage.style.display =
                    "none";


                slasherAnalysis.style.display =
                    "none";


                thrillerPhoneScreen.style.display =
                    "none";


                thrillerClosetGroup.visible =
                    false;


                upstairs.visible =
                    false;


                downstairs.visible =
                    true;


                gameState =
                    "downstairs";


                hasBat =
                    false;


                if (
                    bat.parent !== downstairs
                ) {

                    downstairs.add(
                        bat
                    );
                }


                if (
                    batHitbox.parent !== downstairs
                ) {

                    downstairs.add(
                        batHitbox
                    );
                }


                camera.position.set(
                    0,
                    1.7,
                    5
                );


                yaw =
                    0;


                pitch =
                    0;


                camera.rotation.y =
                    0;


                camera.rotation.x =
                    0;


                flashlight.intensity =
                    42;


                flashlight.distance =
                    28;


                intro.style.display =
                    "block";


                choices.style.display =
                    "flex";


                batChoice.style.display =
                    "block";


                hideChoice.style.display =
                    "block";


                batChoice.textContent =
                    "GRAB BAT & HEAD UPSTAIRS";


                interactPrompt.style.display =
                    "none";


                doorPrompt.style.display =
                    "none";


                phonePrompt.style.display =
                    "none";


                showStatus(
                    "2:12 AM. THE HOUSE IS QUIET AGAIN.",
                    3000
                );

            }
        );
    }
);
// ==========================================================
// REFERENCES -> HOME
// ==========================================================
referencesReturnHome.addEventListener(
    "click",
    () => {
        fadeToBlack(
            () => {
                sourcesPage.style.display =
                    "none";

                openingScreen.style.display =
                    "block";

                openingScreen.scrollTop =
                    0;

                intro.style.display =
                    "none";

                choices.style.display =
                    "none";

                gameState =
                    "home";
            }
        );
    }
);
// ==========================================================
// SLASHER BRAIN -> STUDENT DATA
// ==========================================================

const openStudentDataFromSlasher =
    document.getElementById(
        "openStudentDataFromSlasher"
    );
// Give Slasher -> Student Data button the horror glow.

if (openStudentDataFromSlasher) {

    openStudentDataFromSlasher.style.color =
        "#ff6862";

    openStudentDataFromSlasher.style.background =
        "#100000";

    openStudentDataFromSlasher.style.border =
        "2px solid #ff3e36";

    openStudentDataFromSlasher.style.borderRadius =
        "5px";

    openStudentDataFromSlasher.style.boxShadow =
        "0 0 10px rgba(255,0,0,0.6), " +
        "0 0 24px rgba(255,0,0,0.28)";

    openStudentDataFromSlasher.style.textShadow =
        "0 0 7px red";

    openStudentDataFromSlasher.style.transition =
        "all 0.15s ease";
}

if (openStudentDataFromSlasher) {

    openStudentDataFromSlasher.addEventListener(
        "click",
        () => {

            fadeToBlack(
                () => {

                    showStudentDataPage();

                }
            );

        }
    );

}
// ==========================================================
// RESEARCH PAGES -> STUDENT DATA
// ==========================================================


const openStudentDataFromThriller =
    document.getElementById(
        "openStudentDataFromThriller"
    );
// Give Slasher -> Student Data button the horror glow.

if (openStudentDataFromSlasher) {

    openStudentDataFromSlasher.style.color =
        "#ff6862";

    openStudentDataFromSlasher.style.background =
        "#100000";

    openStudentDataFromSlasher.style.border =
        "2px solid #ff3e36";

    openStudentDataFromSlasher.style.borderRadius =
        "5px";

    openStudentDataFromSlasher.style.boxShadow =
        "0 0 10px rgba(255,0,0,0.6), " +
        "0 0 24px rgba(255,0,0,0.28)";

    openStudentDataFromSlasher.style.textShadow =
        "0 0 7px red";

    openStudentDataFromSlasher.style.transition =
        "all 0.15s ease";
}

if (openStudentDataFromSlasher) {

    openStudentDataFromSlasher.addEventListener(
        "click",
        () => {

            fadeToBlack(
                () => {
                    showStudentDataPage();
                }
            );

        }
    );
    
}



if (openStudentDataFromThriller) {

    openStudentDataFromThriller.addEventListener(
        "click",
        () => {

            fadeToBlack(
                () => {
                    showStudentDataPage();
                }
            );

        }
    );
}
// ==========================================================
// REFERENCES FROM SLASHER BRAIN
// ==========================================================

const slasherSourcesButton =
    document.createElement("button");


slasherSourcesButton.type =
    "button";


slasherSourcesButton.textContent =
    "REFERENCES";


slasherSourcesButton.style.display =
    "block";


slasherSourcesButton.style.margin =
    "20px auto 60px";


slasherSourcesButton.style.padding =
    "15px 28px";


slasherSourcesButton.style.color =
    "#ff5d55";


slasherSourcesButton.style.background =
    "#120000";


slasherSourcesButton.style.border =
    "1px solid #ff3730";


slasherSourcesButton.style.borderRadius =
    "4px";


slasherSourcesButton.style.fontWeight =
    "800";


slasherSourcesButton.style.letterSpacing =
    "0.1em";


slasherSourcesButton.style.cursor =
    "pointer";


slasherSourcesButton.style.textShadow =
    "0 0 7px red";


slasherSourcesButton.style.boxShadow =
    "0 0 10px rgba(255,0,0,0.6)";


slasherSourcesButton.style.transition =
    "all 0.15s ease";


slasherResearchPage.appendChild(
    slasherSourcesButton
);


// Same hover/click glow as the other real buttons.

applyButtonGlow(
    slasherSourcesButton
);
if (openStudentDataFromSlasher) {

    openStudentDataFromSlasher.addEventListener(
        "mouseenter",
        () => {

            openStudentDataFromSlasher.style.color =
                "#ffffff";

            openStudentDataFromSlasher.style.background =
                "#710000";

            openStudentDataFromSlasher.style.boxShadow =
                "0 0 16px red, " +
                "0 0 38px rgba(255,0,0,0.8)";

            openStudentDataFromSlasher.style.textShadow =
                "0 0 8px white, " +
                "0 0 16px red";

            openStudentDataFromSlasher.style.transform =
                "translateY(-2px)";
        }
    );


    openStudentDataFromSlasher.addEventListener(
        "mouseleave",
        () => {

            openStudentDataFromSlasher.style.color =
                "#ff6862";

            openStudentDataFromSlasher.style.background =
                "#100000";

            openStudentDataFromSlasher.style.boxShadow =
                "0 0 10px rgba(255,0,0,0.6), " +
                "0 0 24px rgba(255,0,0,0.28)";

            openStudentDataFromSlasher.style.textShadow =
                "0 0 7px red";

            openStudentDataFromSlasher.style.transform =
                "translateY(0)";
        }
    );

}
if (openStudentDataFromThriller) {

    openStudentDataFromThriller.addEventListener(
        "mouseenter",
        () => {

            openStudentDataFromThriller.style.color =
                "#ffffff";

            openStudentDataFromThriller.style.background =
                "#710000";

            openStudentDataFromThriller.style.boxShadow =
                "0 0 16px red, " +
                "0 0 38px rgba(255,0,0,0.8)";

            openStudentDataFromThriller.style.textShadow =
                "0 0 8px white, " +
                "0 0 16px red";

            openStudentDataFromThriller.style.transform =
                "translateY(-2px)";
        }
    );


    openStudentDataFromThriller.addEventListener(
        "mouseleave",
        () => {

            openStudentDataFromThriller.style.color =
                "#ff6862";

            openStudentDataFromThriller.style.background =
                "#100000";

            openStudentDataFromThriller.style.boxShadow =
                "0 0 10px rgba(255,0,0,0.6), " +
                "0 0 24px rgba(255,0,0,0.28)";

            openStudentDataFromThriller.style.textShadow =
                "0 0 7px red";

            openStudentDataFromThriller.style.transform =
                "translateY(0)";
        }
    );

}


// ==========================================================
// OPEN SOURCES
// ==========================================================

slasherSourcesButton.addEventListener(
    "click",
    () => {

        fadeToBlack(
            () => {

                slasherResearchPage.style.display =
                    "none";


                sourcesPage.style.display =
                    "block";


                sourcesPage.scrollTop =
                    0;


                gameState =
                    "sources";
            }
        );

    }
);

// ==========================================================
// PAGE 1: HOME
// ==========================================================

const openingScreen =
    document.createElement("section");


openingScreen.setAttribute(
    "aria-label",
    "The Horror Brain homepage"
);


openingScreen.style.position =
    "fixed";

openingScreen.style.inset =
    "0";

openingScreen.style.zIndex =
    "1200";

openingScreen.style.display =
    "block";

openingScreen.style.overflowX =
    "hidden";

openingScreen.style.overflowY =
    "auto";

openingScreen.style.overscrollBehavior =
    "contain";

openingScreen.style.touchAction =
    "pan-y";

openingScreen.style.color =
    "#f8eeee";

openingScreen.style.fontFamily =
    "Arial, Helvetica, sans-serif";

openingScreen.style.background =
    `
    radial-gradient(
        circle at 50% 12%,
        rgba(118, 10, 8, 0.26),
        transparent 34%
    ),
    linear-gradient(
        180deg,
        #050505 0%,
        #130202 58%,
        #2a0504 100%
    )
    `;


openingScreen.innerHTML = `

    <style>

        .hb-home {
            width: min(980px, calc(100% - 48px));
            margin: 0 auto;
            padding: 62px 0 76px;
        }


        .hb-hero {
            max-width: 820px;
            margin: 0 auto 48px;
            text-align: center;
        }


        .hb-kicker {
            margin-bottom: 15px;

            color: #ff6860;

            font-size: 0.75rem;
            font-weight: 800;

            letter-spacing: 0.27em;
            text-transform: uppercase;
        }


        .hb-title {
            margin: 0;

            color: #ffffff;

            font-size: clamp(3.7rem, 10vw, 7.5rem);
            line-height: 0.88;

            letter-spacing: -0.045em;
            text-transform: uppercase;

            text-shadow:
                0 0 17px rgba(255, 0, 0, 0.34),
                0 18px 55px rgba(0, 0, 0, 0.92);
        }


        .hb-question {
            margin: 30px 0 22px;

            color: #ff817a;

            font-size: clamp(1.25rem, 3vw, 1.8rem);
            font-weight: 800;

            line-height: 1.35;
        }


        .hb-lead {
            max-width: 770px;
            margin: 0 auto;

            color: #ead9d7;

            font-size: 1.08rem;
            line-height: 1.75;
        }


        .hb-section {
            padding: 34px 0;

            border-top:
                1px solid rgba(255, 255, 255, 0.13);
        }


        .hb-label {
            margin-bottom: 10px;

            color: #ff655d;

            font-size: 0.74rem;
            font-weight: 900;

            letter-spacing: 0.2em;
            text-transform: uppercase;
        }


        .hb-section h2 {
            max-width: 850px;
            margin: 0 0 18px;

            color: #ffffff;

            font-size: clamp(1.65rem, 4vw, 2.5rem);
            line-height: 1.2;
        }


        .hb-section p {
            max-width: 840px;
            margin: 0 0 17px;

            color: #e5d3d1;

            font-size: 1.02rem;
            line-height: 1.72;
        }


        .hb-section p:last-child {
            margin-bottom: 0;
        }


        .hb-guiding-question {
            margin-top: 26px;
            padding: 25px;

            background:
                rgba(10, 0, 0, 0.53);

            border-left:
                4px solid #ff443c;

            box-shadow:
                0 13px 36px rgba(0, 0, 0, 0.27);
        }


        .hb-guiding-question strong {
            display: block;

            color: #ffffff;

            font-size: clamp(1.15rem, 3vw, 1.5rem);
            line-height: 1.5;
        }


        .hb-discovery-grid {
            display: grid;

            grid-template-columns:
                repeat(3, minmax(0, 1fr));

            gap: 16px;

            margin-top: 26px;
        }


        .hb-discovery-card {
            padding: 21px;

            background:
                rgba(8, 0, 0, 0.46);

            border-top:
                2px solid #9c302a;
        }


        .hb-card-number {
            margin-bottom: 9px;

            color: #ff5d55;

            font-size: 0.74rem;
            font-weight: 900;

            letter-spacing: 0.18em;
        }


        .hb-discovery-card h3 {
            margin: 0 0 8px;

            color: #ffffff;

            font-size: 1.08rem;
        }


        .hb-discovery-card p {
            margin: 0;

            color: #cfbfbd;

            font-size: 0.92rem;
            line-height: 1.58;
        }


        .hb-controls {
            display: grid;

            grid-template-columns:
                repeat(2, minmax(0, 1fr));

            gap: 13px;

            margin-top: 24px;
        }


        .hb-control {
            padding: 16px 18px;

            color: #d7c6c4;

            background:
                rgba(0, 0, 0, 0.34);

            border:
                1px solid rgba(255, 255, 255, 0.1);

            line-height: 1.55;
        }


        .hb-control strong {
            display: block;

            margin-bottom: 5px;

            color: #ffffff;

            font-size: 0.78rem;

            letter-spacing: 0.12em;
        }


        .hb-accessibility {
            margin-top: 24px;
            padding: 19px;

            color: #cbbab8;

            background:
                rgba(0, 0, 0, 0.29);

            border-left:
                3px solid #86423d;

            line-height: 1.65;
        }


        .hb-accessibility strong {
            color: #ffffff;
        }


        .hb-actions {
            display: flex;

            flex-direction: column;
            align-items: center;

            gap: 16px;

            margin-top: 40px;
        }


        #enterHorrorExperience {
            padding: 18px 38px;

            color: #ff6962;
            background: #160000;

            border:
                2px solid #ff4038;

            border-radius: 5px;

            font-size: 1rem;
            font-weight: 900;

            letter-spacing: 0.15em;

            cursor: pointer;

            text-shadow:
                0 0 8px red;

            box-shadow:
                0 0 12px rgba(255, 0, 0, 0.62);

            animation:
                hbEnterPulse
                1.35s
                ease-in-out
                infinite;
        }


        @keyframes hbEnterPulse {

            0%,
            100% {
                transform: scale(1);

                box-shadow:
                    0 0 10px rgba(255, 0, 0, 0.52),
                    0 0 22px rgba(255, 0, 0, 0.2);
            }


            50% {
                color: #ffffff;

                transform: scale(1.035);

                box-shadow:
                    0 0 18px red,
                    0 0 38px rgba(255, 0, 0, 0.72);
            }

        }


        #enterHorrorExperience:hover,
        #enterHorrorExperience:focus-visible {
            color: #ffffff;
            background: #6b0000;

            outline:
                3px solid #ffffff;

            outline-offset: 4px;
        }


        #enterHorrorExperience:active {
            background: #980000;

            transform: scale(0.98);
        }


        #openProjectSnapshot {
            padding: 12px 19px;

            color: #c9bab8;
            background: transparent;

            border:
                1px solid #675452;

            border-radius: 4px;

            font-size: 0.76rem;
            font-weight: 800;

            letter-spacing: 0.13em;

            cursor: pointer;
        }


        #openProjectSnapshot:hover,
        #openProjectSnapshot:focus-visible {
            color: #ffffff;

            border-color: #ff6a62;

            outline:
                2px solid #ffffff;

            outline-offset: 3px;
        }


        @media (max-width: 750px) {

            .hb-discovery-grid,
            .hb-controls {
                grid-template-columns: 1fr;
            }

        }


        @media (max-width: 500px) {

            .hb-home {
                width: min(100% - 30px, 980px);
                padding-top: 46px;
            }


            #enterHorrorExperience {
                width: 100%;
                max-width: 360px;

                padding: 17px 20px;
            }

        }


        @media (prefers-reduced-motion: reduce) {

            #enterHorrorExperience {
                animation: none;
            }

        }

    </style>


    <main class="hb-home">


        <header class="hb-hero">

            <div class="hb-kicker">
                Interactive Horror Psychology Project
            </div>


            <h1 class="hb-title">
                The Horror Brain
            </h1>


            <div class="hb-question">
                Why do we willingly choose to feel afraid?
            </div>


            <p class="hb-lead">

                Horror creates a strange contradiction. Audiences
                know that fictional threats cannot physically harm
                them, yet people voluntarily choose to experience
                suspense, anxiety, shock, and fear.

                My earlier research began by asking why an experience
                designed to frighten us can still feel entertaining,
                meaningful, or appealing.

            </p>

        </header>


        <section class="hb-section">

            <div class="hb-label">
                01 · From P2 to P3
            </div>


            <h2>
                One question led to another.
            </h2>


            <p>

                My previous project explored why people may enjoy
                horror despite voluntarily exposing themselves to
                fear and stress. That research introduced ideas
                connected to prediction, arousal, uncertainty,
                emotional control, and confronting frightening ideas
                from a position of physical safety.

            </p>


            <p>

                But the research left me with another question:
                <strong>
                    Do all horror films create fear in the same way?
                </strong>

                I became especially interested in the difference
                between slashers, which often confront audiences
                with visible and immediate threats, and psychological
                thrillers, which may limit information and prolong
                uncertainty.

            </p>


            <div class="hb-guiding-question">

                <div class="hb-label">
                    Guiding Question
                </div>


                <strong>

                    How do different horror subgenres create
                    different experiences of fear, and what can
                    those differences reveal about the way audiences
                    respond to fictional threats?

                </strong>

            </div>

        </section>


        <section class="hb-section">

            <div class="hb-label">
                02 · Why It Matters
            </div>


            <h2>
                Not every frightening experience affects us in the same way.
            </h2>


            <p>

                The goal of this project is not to determine which
                horror subgenre is scarier or which response is
                correct. Instead, <strong>The Horror Brain</strong>
                asks viewers to become more aware of how fear is
                constructed.

            </p>


            <p>

                Recognizing these techniques can help audiences
                understand why one form of horror affects them
                differently from another. Viewers can begin noticing
                how filmmakers use sound, visibility, timing,
                anticipation, and uncertainty to shape an experience.

            </p>

        </section>


        <section class="hb-section">

            <div class="hb-label">
                03 · The Interactive Experience
            </div>


            <h2>
                Experience the difference before reading about it.
            </h2>


            <p>

                Instead of presenting the research first, this
                project asks you to experience the difference. You
                will enter a dark house after hearing a disturbance
                upstairs and decide how you would genuinely respond.

            </p>


            <p>

                Your choice determines which research path you
                encounter first. After completing that path, you can
                explore the alternative response and compare the two
                experiences.

            </p>


            <div class="hb-discovery-grid">


                <article class="hb-discovery-card">

                    <div class="hb-card-number">
                        01
                    </div>

                    <h3>
                        Experience
                    </h3>

                    <p>
                        Make an instinctive choice inside an uncertain threat.
                    </p>

                </article>


                <article class="hb-discovery-card">

                    <div class="hb-card-number">
                        02
                    </div>

                    <h3>
                        Understand
                    </h3>

                    <p>
                        Connect your choice to research about horror psychology.
                    </p>

                </article>


                <article class="hb-discovery-card">

                    <div class="hb-card-number">
                        03
                    </div>

                    <h3>
                        Compare
                    </h3>

                    <p>
                        Try the alternative path and compare it with student responses.
                    </p>

                </article>


            </div>

        </section>


        <section class="hb-section">

            <div class="hb-label">
                04 · How to Play
            </div>


            <h2>
                Explore. Notice. Choose.
            </h2>


            <div class="hb-controls">


                <div class="hb-control">

                    <strong>
                        LOOK
                    </strong>

                    Use two fingers on the trackpad to look around
                    the 3D environment.

                </div>


                <div class="hb-control">

                    <strong>
                        AIM
                    </strong>

                    Point the + in the center of the screen toward
                    objects.

                </div>


                <div class="hb-control">

                    <strong>
                        INTERACT
                    </strong>

                    Click when a glowing action prompt appears.

                </div>


                <div class="hb-control">

                    <strong>
                        CHOOSE
                    </strong>

                    Respond as you genuinely would. Your decision
                    determines which path appears first.

                </div>


                <div class="hb-control">

                    <strong>
                        READ
                    </strong>

                    Informational pages use normal two-finger
                    scrolling.

                </div>


                <div class="hb-control">

                    <strong>
                        COMPARE
                    </strong>

                    After completing one route, use the other-choice
                    button to experience the alternative path.

                </div>


            </div>


            <div class="hb-accessibility">

                <strong>Accessibility:</strong>

               Images include alternative text where appropriate,
    embedded media use descriptive titles, and interactive
    controls include visible keyboard focus.
            </div>

        </section>


        <div class="hb-actions">


            <button
                id="enterHorrorExperience"
                type="button"
            >
                ENTER THE EXPERIENCE
            </button>


            <button
                id="openProjectSnapshot"
                type="button"
            >
                PRESENTATION SNAPSHOT
            </button>


        </div>


    </main>
`;


document.body.appendChild(
    openingScreen
);


// Stop Home's wheel events from reaching the 3D camera.
// The browser remains free to scroll Home normally.

openingScreen.addEventListener(
    "wheel",
    (event) => {

        event.stopPropagation();

    },
    {
        passive: true
    }
);


// Keep the 3D scenario hidden until the main button is used.

intro.style.display =
    "none";

choices.style.display =
    "none";


const enterHorrorExperience =
    document.getElementById(
        "enterHorrorExperience"
    );


const openProjectSnapshot =
    document.getElementById(
        "openProjectSnapshot"
    );


// ==========================================================
// HOME -> 3D EXPERIENCE
// ==========================================================

enterHorrorExperience.addEventListener(
    "click",
    () => {

        fadeToBlack(
            () => {

                openingScreen.style.display =
                    "none";


                gameState =
                    "downstairs";


                downstairs.visible =
                    true;


                intro.style.display =
                    "block";


                choices.style.display =
                    "flex";


                showStatus(
                    "2:12 AM. YOU HEAR A NOISE UPSTAIRS.",
                    3500
                );

            }
        );
    }
);



// ==========================================================
// HOME -> 3D EXPERIENCE
// ==========================================================

enterHorrorExperience.addEventListener(
    "click",
    () => {

        fadeToBlack(
            () => {

                openingScreen.style.display =
                    "none";


                gameState =
                    "downstairs";


                downstairs.visible =
                    true;


                intro.style.display =
                    "block";


                choices.style.display =
                    "flex";


                showStatus(
                    "2:12 AM. YOU HEAR A NOISE UPSTAIRS.",
                    3500
                );

            }
        );
    }
);


// ==========================================================
// PRESENTATION SNAPSHOT PAGE
// ==========================================================
const presentationSnapshotPage =
    document.createElement("section");

presentationSnapshotPage.setAttribute(
    "aria-label",
    "The Horror Brain presentation snapshot"
);

presentationSnapshotPage.style.position =
    "fixed";
presentationSnapshotPage.style.inset =
    "0";
presentationSnapshotPage.style.zIndex =
    "1250";
presentationSnapshotPage.style.display =
    "none";
presentationSnapshotPage.style.overflowX =
    "hidden";
presentationSnapshotPage.style.overflowY =
    "auto";
presentationSnapshotPage.style.touchAction =
    "pan-y";
presentationSnapshotPage.style.color =
    "#f8eeee";
presentationSnapshotPage.style.fontFamily =
    "Arial, Helvetica, sans-serif";
presentationSnapshotPage.style.background =
    "linear-gradient(180deg, #050505 0%, #210403 55%, #080808 100%)";
presentationSnapshotPage.innerHTML = `
    <style>
        .snapshot-content {
            width:min(1000px, calc(100% - 48px));
            margin:0 auto;
            padding:60px 0 80px;
        }

        .snapshot-kicker {
            margin:0 0 12px;
            color:#ff6860;
            font-size:0.78rem;
            font-weight:800;
            letter-spacing:0.22em;
            text-transform:uppercase;
        }

        .snapshot-title {
            margin:0;
            color:#ffffff;
            font-size:clamp(2.8rem, 8vw, 5.5rem);
            line-height:0.95;
            text-transform:uppercase;
            text-shadow:0 0 18px rgba(255,0,0,0.42);
        }

        .snapshot-intro {
            max-width:720px;
            margin:24px 0 42px;
            color:#ead9d7;
            font-size:1.05rem;
            line-height:1.7;
        }

        .snapshot-section {
            margin-top:24px;
            padding:26px;
            background:rgba(0,0,0,0.36);
            border:1px solid rgba(255,104,96,0.22);
            border-left:4px solid #ff6860;
            border-radius:6px;
        }

        .snapshot-label {
            margin-bottom:9px;
            color:#ff6860;
            font-size:0.76rem;
            font-weight:900;
            letter-spacing:0.18em;
            text-transform:uppercase;
        }

        .snapshot-section h2 {
            margin:0 0 14px;
            color:#ffffff;
            font-size:clamp(1.4rem, 3vw, 2rem);
        }

        .snapshot-section p {
            margin:0;
            color:#dfcccc;
            line-height:1.7;
        }

        .snapshot-flow {
            display:grid;
            grid-template-columns:1fr auto 1fr auto 1fr;
            gap:14px;
            align-items:center;
            margin-top:20px;
        }

        .snapshot-flow-card {
            padding:18px;
            text-align:center;
            background:rgba(255,255,255,0.04);
            border:1px solid rgba(255,255,255,0.1);
            border-radius:6px;
        }

        .snapshot-flow-card strong {
            display:block;
            margin-bottom:7px;
            color:#ffffff;
        }

        .snapshot-flow-card span {
            color:#cbbbbb;
            font-size:0.9rem;
            line-height:1.5;
        }

        .snapshot-arrow {
            color:#ff6860;
            font-size:1.5rem;
            font-weight:900;
        }

        .snapshot-routes {
            display:grid;
            grid-template-columns:repeat(2, minmax(0, 1fr));
            gap:16px;
            margin-top:20px;
        }

        .snapshot-route {
            padding:22px;
            background:rgba(255,255,255,0.04);
            border-top:3px solid #ff5555;
        }

        .snapshot-route strong {
            display:block;
            margin-bottom:8px;
            color:#ff6860;
            font-size:0.78rem;
            letter-spacing:0.15em;
        }

        .snapshot-route h3 {
            margin:0 0 11px;
            color:#ffffff;
            font-size:1.35rem;
        }

        .snapshot-route p {
            color:#cbbbbb;
            font-size:0.94rem;
        }

        .snapshot-data {
            display:grid;
            grid-template-columns:repeat(2, minmax(0, 1fr));
            gap:14px;
            margin-top:20px;
        }

        .snapshot-stat {
            padding:22px;
            text-align:center;
            background:rgba(255,104,96,0.07);
            border:1px solid rgba(255,104,96,0.22);
            border-radius:6px;
        }

        .snapshot-stat-number {
            color:#ff6860;
            font-size:clamp(2.5rem, 7vw, 4rem);
            font-weight:900;
            line-height:1;
        }

        .snapshot-stat-label {
            margin-top:8px;
            color:#ffffff;
            font-weight:800;
        }

        .snapshot-stat-note {
            margin-top:5px;
            color:#baa9a7;
            font-size:0.86rem;
        }

        .snapshot-takeaway {
            margin-top:24px;
            padding:30px;
            text-align:center;
            background:rgba(255,0,0,0.07);
            border:1px solid rgba(255,90,80,0.3);
        }

        .snapshot-takeaway h2 {
            margin:0 0 14px;
            color:#ffffff;
            font-size:clamp(1.7rem, 4vw, 2.6rem);
            text-transform:uppercase;
            text-shadow:0 0 12px rgba(255,0,0,0.4);
        }

        .snapshot-takeaway p {
            max-width:760px;
            margin:0 auto;
            color:#ead9d7;
            line-height:1.7;
        }

        .snapshot-actions {
            display:flex;
            flex-wrap:wrap;
            gap:14px;
            margin-top:30px;
            padding-top:26px;
            border-top:1px solid rgba(255,255,255,0.14);
        }

        .snapshot-button {
            flex:1 1 240px;
            padding:16px 22px;
            color:#ffffff;
            background:#6d0808;
            border:1px solid #ff5555;
            border-radius:4px;
            font-weight:900;
            letter-spacing:0.09em;
            cursor:pointer;
            box-shadow:0 0 10px rgba(255,0,0,0.28);
            transition:
                background 0.2s ease,
                box-shadow 0.2s ease,
                transform 0.2s ease;
        }

        .snapshot-button:hover,
        .snapshot-button:focus-visible {
            background:#a20d0d;
            box-shadow:
                0 0 14px rgba(255,50,50,0.8),
                0 0 30px rgba(255,0,0,0.5);
            transform:translateY(-2px);
            outline:3px solid #ffffff;
            outline-offset:3px;
        }

        @media (max-width:760px) {
            .snapshot-flow {
                grid-template-columns:1fr;
            }

            .snapshot-arrow {
                transform:rotate(90deg);
                text-align:center;
            }

            .snapshot-routes,
            .snapshot-data {
                grid-template-columns:1fr;
            }
        }
    </style>

    <main class="snapshot-content">
        <p class="snapshot-kicker">
            The Horror Brain
        </p>

        <h1 class="snapshot-title">
            Presentation Snapshot
        </h1>

        <p class="snapshot-intro">
            A short guide to the question, design, research,
            and original student responses behind the project.
        </p>

        <section class="snapshot-section">
            <div class="snapshot-label">
                01 · From P2 to P3
            </div>

            <h2>
                One question led to another.
            </h2>

            <div class="snapshot-flow">
                <div class="snapshot-flow-card">
                    <strong>P2</strong>
                    <span>
                        Why do people willingly consume horror
                        when it is designed to frighten them?
                    </span>
                </div>

                <div
                    class="snapshot-arrow"
                    aria-hidden="true"
                >
                    →
                </div>

                <div class="snapshot-flow-card">
                    <strong>Question Left Behind</strong>
                    <span>
                        Do different horror subgenres create
                        different kinds of fear?
                    </span>
                </div>

                <div
                    class="snapshot-arrow"
                    aria-hidden="true"
                >
                    →
                </div>

                <div class="snapshot-flow-card">
                    <strong>P3</strong>
                    <span>
                        The Horror Brain compares two different
                        ways fictional threats can organize fear.
                    </span>
                </div>
            </div>
        </section>

        <section class="snapshot-section">
            <div class="snapshot-label">
                02 · The Interactive Idea
            </div>

            <h2>
                One threat. Two responses.
            </h2>

            <p>
                Visitors encounter the frightening situation before
                being told what their choice represents. The goal is
                to experience the difference first and interpret it
                through research afterward.
            </p>

            <div class="snapshot-routes">
                <article class="snapshot-route">
                    <strong>SLASHER BRAIN</strong>
                    <h3>
                        Immediate Confrontation
                    </h3>
                    <p>
                        Visible danger, sudden sensory cues,
                        pressure to react, and rapid changes
                        between anticipation and confrontation.
                    </p>
                </article>

                <article class="snapshot-route">
                    <strong>THRILLER BRAIN</strong>
                    <h3>
                        Sustained Uncertainty
                    </h3>
                    <p>
                        Hidden threats, incomplete information,
                        silence, waiting, and continued prediction.
                    </p>
                </article>
            </div>
        </section>

        <section class="snapshot-section">
            <div class="snapshot-label">
                03 · What the Research Adds
            </div>

            <h2>
                Fear depends on more than the threat itself.
            </h2>

            <p>
                The published research connects horror to prediction,
                uncertainty, physiological arousal, sensation seeking,
                and the experience of fear from a position of physical
                safety. The two routes use those ideas differently:
                one emphasizes immediate reaction, while the other
                emphasizes anticipation and incomplete information.
            </p>
        </section>

        <section class="snapshot-section">
            <div class="snapshot-label">
                04 · Original Student Research
            </div>

            <h2>
                What did other viewers do?
            </h2>

            <p>
                My anonymous student survey is an original primary
                source for the project. Data collection is still in
                progress, so these results represent the current
                responses rather than all horror audiences.
            </p>

            <div class="snapshot-data">
                <div class="snapshot-stat">
                    <div class="snapshot-stat-number">
                        ${Math.round(
                            studentSurveyData.survivalChoice.hide /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </div>

                    <div class="snapshot-stat-label">
                        CHOSE TO HIDE
                    </div>

                    <div class="snapshot-stat-note">
                        ${studentSurveyData.survivalChoice.hide}
                        of ${studentSurveyData.totalResponses}
                        current responses
                    </div>
                </div>

                <div class="snapshot-stat">
                    <div class="snapshot-stat-number">
                        ${Math.round(
                            studentSurveyData.hiddenThreatReaction.predictionFocused /
                            studentSurveyData.totalResponses * 100
                        )}%
                    </div>

                    <div class="snapshot-stat-label">
                        BECAME PREDICTION-FOCUSED
                    </div>

                    <div class="snapshot-stat-note">
                        When the threat remained hidden
                    </div>
                </div>
            </div>
        </section>

        <section class="snapshot-takeaway">
            <div class="snapshot-label">
                05 · So What?
            </div>

            <h2>
                Horror does not create one universal fear response.
            </h2>

            <p>
                Different techniques can shape attention,
                anticipation, physical reactions, and behavioral
                choices differently. The goal of The Horror Brain
                is to help viewers notice how fear is being
                constructed and recognize which techniques affect
                them personally.
            </p>
        </section>

        <div class="snapshot-actions">
            <button
                id="snapshotDemoExperience"
                class="snapshot-button"
                type="button"
            >
                DEMO THE EXPERIENCE
            </button>

            <button
                id="snapshotReturnHome"
                class="snapshot-button"
                type="button"
            >
                RETURN HOME
            </button>
        </div>
    </main>
`;

document.body.appendChild(
    presentationSnapshotPage
);
// ==========================================================
// PRESENTATION SNAPSHOT NAVIGATION
// ==========================================================
const snapshotDemoExperience =
    document.getElementById(
        "snapshotDemoExperience"
    );

const snapshotReturnHome =
    document.getElementById(
        "snapshotReturnHome"
    );

// ----------------------------------------------------------
// SNAPSHOT -> 3D EXPERIENCE
// ----------------------------------------------------------
snapshotDemoExperience.addEventListener(
    "click",
    () => {
        fadeToBlack(
            () => {
                presentationSnapshotPage.style.display =
                    "none";

                openingScreen.style.display =
                    "none";

                gameState =
                    "downstairs";

                downstairs.visible =
                    true;

                intro.style.display =
                    "block";

                choices.style.display =
                    "flex";

                showStatus(
                    "2:12 AM. YOU HEAR A NOISE UPSTAIRS.",
                    3500
                );
            }
        );
    }
);

// ----------------------------------------------------------
// SNAPSHOT -> HOME
// ----------------------------------------------------------
snapshotReturnHome.addEventListener(
    "click",
    () => {
        fadeToBlack(
            () => {
                presentationSnapshotPage.style.display =
                    "none";

                openingScreen.style.display =
                    "block";

                openingScreen.scrollTop =
                    0;

                intro.style.display =
                    "none";

                choices.style.display =
                    "none";

                gameState =
                    "home";
            }
        );
    }
);
// ==========================================================
// HOME -> PRESENTATION SNAPSHOT
// ==========================================================
openProjectSnapshot.addEventListener(
    "click",
    () => {
        fadeToBlack(
            () => {
                openingScreen.style.display =
                    "none";

                presentationSnapshotPage.style.display =
                    "block";

                presentationSnapshotPage.scrollTop =
                    0;

                intro.style.display =
                    "none";

                choices.style.display =
                    "none";

                gameState =
                    "presentationSnapshot";
            }
        );
    }
);
// ==========================================================
// MAIN GAME LOOP
// ==========================================================

function animate() {

    requestAnimationFrame(
        animate
    );

    // Flashlight follows where we're looking.
    updateFlashlight();


    // Downstairs bat detection.
    updateBatPrompt();


    // Upstairs door detection.
    updateDoorPrompt();

    updateThrillerPhonePrompt();
    


    // Draw everything.
    renderer.render(
        scene,
        camera
    );
}


animate();
