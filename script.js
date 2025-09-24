// 3x3 laua indeksid: 0..8

let maxSugavus = 3;

const liikumised = {
    0: [1, 3, 4],  // vasak ülemine
    1: [0, 2, 4],  // ülemine keskmine
    2: [1, 4, 5],  // ülemine parem
    3: [0, 4, 6],  // keskmine vasak
    4: [0,1,2,3,5,6,7,8], // keskmine – ühendatud kõigiga diagonaalselt ja otse
    5: [2, 4, 8],  // keskmine parem
    6: [3, 4, 7],  // alumine vasak
    7: [4, 6, 8],  // alumine keskmine
    8: [4, 5, 7]   // alumine parem
};


function kelleKord(seis) {
    let x = seis.filter(s => s === "X").length;
    let o = seis.filter(s => s === "O").length;
    return (x === o) ? "O" : "X"; // X alati alustab
}

// Abifunktsioon: tagastab vastase sümboli
function vastane(m) {
    return m === "X" ? "O" : "X";
}

// Kuvab laua 3x3 kujul HTML-is
function laudHTML(seis, kordOverride) {
    const show = v => v;
    const r = (i) => `${show(seis[i])} ${show(seis[i+1])} ${show(seis[i+2])}`;
    const kord = (typeof kordOverride !== "undefined") ? kordOverride : kelleKord(seis);
    const terminal = voiduKontroll(seis) !== "?";
    return `<pre class="board">${r(0)}\n${r(3)}\n${r(6)}</pre>` +
           (terminal ? "" : `<div class="turn">Käib: ${kord}</div>`);
}

function alamseisud(seis, kord) {
    let seisud = [];
    for (let i = 0; i < seis.length; i++) {
        if (seis[i] === kord) {
            for (let j of liikumised[i]) {
                if (seis[j] === "-") {
                    let uus = seis.slice();
                    uus[i] = "-";
                    uus[j] = kord;
                    seisud.push(uus);
                }
            }
        }
    }
    return seisud;
}

function voiduKontroll(seis) {
    let võiduliinid = [
        [0,1,2],[3,4,5],[6,7,8], // read
        [0,3,6],[1,4,7],[2,5,8], // veerud
        [0,4,8],[2,4,6]          // diagonaalid
    ];
    for (let liin of võiduliinid) {
        let [a,b,c] = liin;
        if (seis[a] !== "-" && seis[a] === seis[b] && seis[b] === seis[c]) {
            return seis[a] === "X" ? 1 : -1;// X võit = 1, O võit = -1
        }
    }
    return "?";
}

function seisuHinnang(seis, kord, sügavus=0, max=10) {
    let v = voiduKontroll(seis);
    if (v !== "?") return v;
    if (sügavus >= max) return 0;

    let a = alamseisud(seis, kord);
    if (a.length === 0) return 0;

    let hinnangud = a.map(aseis => seisuHinnang(aseis, vastane(kord), sügavus+1, max));
    return (kord === "X") 
        ? Math.max(...hinnangud) 
        : Math.min(...hinnangud);
}


function puuNode(seis, sügavus = 0, kord = kelleKord(seis)) {
    const li = document.createElement("li");
    const v = voiduKontroll(seis);
    const winnerText = (v === 1) ? " <span class='winner'>X võit</span>"
                      : (v === -1) ? " <span class='winner'>O võit</span>"
                      : "";
    li.innerHTML = laudHTML(seis, kord) + 
                   " <span class='score'>(" + seisuHinnang(seis, kord, 0, maxSugavus) + ")</span>" +
                   winnerText;

    // Ära laienda, kui keegi on juba võitnud
    const terminal = v !== "?";
    if (!terminal && sügavus < maxSugavus) {
        const children = alamseisud(seis, kord);
        if (children.length > 0) {
            const toggle = document.createElement("button");
            toggle.textContent = "+";
            toggle.onclick = () => {
                // kui juba avatud → sulge
                if (li.querySelector("ul")) {
                    li.removeChild(li.querySelector("ul"));
                    toggle.textContent = "+";
                } else {
                    const ul = document.createElement("ul");
                    for (let child of children) {
                        ul.appendChild(puuNode(child, sügavus + 1, vastane(kord)));
                    }
                    li.appendChild(ul);
                    toggle.textContent = "–";
                }
            };
            li.insertBefore(toggle, li.firstChild);
        }
    }
    return li;
}

function render(seis) {
    const el = document.getElementById("span1");
    if (el) {
        el.innerHTML = ""; // puhasta
        const ul = document.createElement("ul");
        ul.appendChild(puuNode(seis));
        el.appendChild(ul);
    }
}

function algus() {
    let seis = [
        "X","O","X",
        "-","O","-",
        "-","X","O"
    ];
    const slider = document.getElementById("depthSlider");
    const label = document.getElementById("depthValue");
    if (slider) {
        maxSugavus = parseInt(slider.value, 10);
        if (label) label.textContent = String(maxSugavus);
        slider.addEventListener("input", () => {
            maxSugavus = parseInt(slider.value, 10);
            if (label) label.textContent = String(maxSugavus);
            render(seis);
        });
    }
    render(seis);
}
