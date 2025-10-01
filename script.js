// 3x3 laua indeksid: 0..8

let maxSugavus = 3;

const liikumised = {
    0: [1, 3, 4],  
    1: [0, 2, 4],  
    2: [1, 4, 5],  
    3: [0, 4, 6],  
    4: [0,1,2,3,5,6,7,8], 
    5: [2, 4, 8],  
    6: [3, 4, 7],  
    7: [4, 6, 8],  
    8: [4, 5, 7]   
};

function kelleKord() {
    // Liikumisfaasis jälgime käiku globaalselt
    return kord;
}

// Abifunktsioon: tagastab teise mängija sümboli
function teineMängija(m) {
    if (m === "X") return "O";
    if (m === "O") return "X";
    return null;
}

// Kõik võimalikud alamseisud konkreetse mängija käigul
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
    let võiduKombinatsioonid = [
        [0,1,2],[3,4,5],[6,7,8], // read
        [0,3,6],[1,4,7],[2,5,8], // veerud
        [0,4,8],[2,4,6]          // diagonaalid
    ];
    for (let kombinatsioon of võiduKombinatsioonid) {
        let [a,b,c] = kombinatsioon;
        if (seis[a] !== "-" && seis[a] === seis[b] && seis[b] === seis[c]) {
            return seis[a] === "X" ? 1 : -1; // X võit = 1, O võit = -1
        }
    }
    return "?";
}

function seisuHinnang(seis, kord, sügavus=0) {
    let v = voiduKontroll(seis);
    if (v !== "?") return v;
    if (sügavus >= maxSugavus) return 0;

    let a = alamseisud(seis, kord);
    if (a.length === 0) return 0;

    let hinnangud = a.map(aseis => seisuHinnang(aseis, teineMängija(kord), sügavus+1));
    return (kord === "X") 
        ? Math.max(...hinnangud) 
        : Math.min(...hinnangud);
}

let seis = [
    "O","X","O",
    "-","X","-",
    "-","O","X"
];
let kasutaja = "O";
let arvuti = "X";
let valitud = null;
let kord = kasutaja;

function joonista() {
    const board = document.getElementById("board");
    board.innerHTML = "";
    board.className = "board-grid";
    seis.forEach((cell,i) => {
        const div = document.createElement("div");
        div.className = "cell";
        div.textContent = cell==="-" ? "" : cell;
        // Presentational classes for CSS-only coloring of pieces
        if (cell === "X") div.classList.add("x");
        if (cell === "O") div.classList.add("o");
        div.onclick = () => kasutajaKäik(i);
        if (i===valitud) div.classList.add("selected");
        board.appendChild(div);
    });
    const v = voiduKontroll(seis);
    const status = document.getElementById("status");
    if (v===1) status.textContent="Arvuti võitis!";
    else if (v===-1) status.textContent="Sina võitsid!";
    else status.textContent = (kelleKord()===kasutaja) ? "Sinu käik" : "Arvuti käik";
}

function kasutajaKäik(i) {
    if (voiduKontroll(seis)!=="?") return;
    if (kelleKord()!==kasutaja) return;
    if (valitud===null) {
        if (seis[i]===kasutaja) {
            valitud = i;
            joonista();
        }
    } else {
        if (seis[i]==="-" && liikumised[valitud].includes(i)) {
            seis[i]=kasutaja;
            seis[valitud]="-";
            valitud=null;
            // Nüüd on arvuti kord
            kord = arvuti;
            joonista();
            setTimeout(arvutiKäik, 400);
        } else {
            valitud = null;
            joonista();
        }
    }
}
function arvutiKäik() {
    if (voiduKontroll(seis) !== "?") return;
    if (kelleKord() !== arvuti) return;
    const moves = alamseisud(seis, arvuti);
    if (moves.length === 0) return;
    let parim = null, parimScore = null;
    for (const m of moves) {
        const score = seisuHinnang(m, kasutaja);
        if (parimScore === null || score > parimScore) {
            parimScore = score;
            parim = m;
        }
    }
    seis = parim;
    // Järgmine käik kuulub kasutajale
    kord = kasutaja;
    joonista();
}

function algus() {
    joonista();
}