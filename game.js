const game = document.getElementById("game");

let currentView = "center";

renderView();

function renderView() {
    if (currentView === "center") {
        game.innerHTML = `
            <img src="assets/center.PNG" class="scene-image" alt="Dark staircase">

            <div class="hud">
                <h1>2:12 AM</h1>

                <p>The power went out nearly an hour ago.</p>
                <p><strong>THUMP.</strong></p>
                <p>Something moved upstairs.</p>

                <button type="button" onclick="lookLeft()">
                    Look Left
                </button>

                <button type="button" onclick="lookRight()">
                    Look Right
                </button>
            </div>
        `;
    }

    if (currentView === "left") {
        game.innerHTML = `
            <img src="assets/left.PNG" class="scene-image" alt="Dark living room">

            <div class="hud">
                <h2>Living Room</h2>

                <p>A wooden bat stands in the umbrella holder.</p>

                <button type="button" onclick="lookCenter()">
                    Look Center
                </button>
            </div>
        `;
    }

    if (currentView === "right") {
        game.innerHTML = `
            <img src="assets/right.PNG" class="scene-image" alt="Dark kitchen">

            <div class="hud">
                <h2>Kitchen</h2>

                <p>Unwashed dishes remain on the island.</p>

                <button type="button" onclick="lookCenter()">
                    Look Center
                </button>
            </div>
        `;
    }
}

function lookLeft() {
    currentView = "left";
    renderView();
}

function lookCenter() {
    currentView = "center";
    renderView();
}

function lookRight() {
    currentView = "right";
    renderView();
}