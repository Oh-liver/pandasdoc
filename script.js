// Zoznam sekcií v sidebare – nové položky stačí pridať sem
const sekcie = [
    "10 minutes to pandas",
    "Intro to data structures",
    "Essential basic functionality",
    "IO tools (text, CSV, HDF5, …)",
    "PyArrow Functionality",
    "Indexing and selecting data",
    "MultiIndex / advanced indexing",
    "Copy-on-Write (CoW)",
    "Merge, join, concatenate and compare",
    "Reshaping and pivot tables",
    "Working with text data",
    "Working with missing data",
    "Duplicate Labels",
    "Categorical data",
    "Nullable integer data type",
    "Nullable Boolean data type",
    "Chart visualization",
    "Table Visualization",
    "User-Defined Functions (UDFs)",
    "Group by: split-apply-combine",
    "Windowing operations",
    "Time series / date functionality",
    "Time deltas",
    "Options and settings",
    "Enhancing performance",
    "Scaling to large datasets",
    "Sparse data structures",
    "Frequently Asked Questions (FAQ)",
    "Cookbook",
    // Cvičenia zo školy (sekcie/cvicenie-*.html, zdroj: priečinok cvicenia/)
    "Cvičenie 3: ETL v dátových skladoch",
    "Cvičenie 6: Pochopenie a príprava dát",
    "Cvičenie 7: Prediktívne metódy DM",
    "Cvičenie 8: Deskriptívne metódy DM",
    "Súhrnný príklad: Analýza tučniakov"
];

// "IO tools (text, CSV, HDF5, …)" -> "io-tools-text-csv-hdf5"
// "Cvičenie 6: Príprava dát" -> "cvicenie-6-priprava-dat" (diakritika sa odstráni)
const slug = text => text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const nav = document.getElementById("sidebar-nav");
const nadpis = document.getElementById("content-title");
const obsah = document.getElementById("content-body");
const drobcek = document.getElementById("breadcrumb-current");
const toc = document.getElementById("toc");
const tocNav = document.getElementById("toc-nav");

const IKONA_KOPIROVAT = '<svg viewBox="0 0 16 16"><path d="M0 6.75C0 5.78.78 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"/><path d="M5 1.75C5 .78 5.78 0 6.75 0h7.5C15.22 0 16 .78 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"/></svg>';
const IKONA_HOTOVO = '<svg viewBox="0 0 16 16"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>';

// Skopírovanie textu do schránky (s náhradou pre staršie prehliadače / file://)
function kopiruj(text) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
    }
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    document.execCommand("copy");
    t.remove();
    return Promise.resolve();
}

// Pridanie tlačidla "Kopírovať" ku každému príkladu kódu (pre.code-in)
function pridajKopirovanie() {
    obsah.querySelectorAll("pre.code-in").forEach(pre => {
        const btn = document.createElement("button");
        btn.className = "copy-btn";
        btn.title = "Kopírovať";
        btn.innerHTML = IKONA_KOPIROVAT;

        btn.addEventListener("click", () => {
            const kod = pre.querySelector("code") || pre;
            kopiruj(kod.textContent).then(() => {
                btn.classList.add("copied");
                btn.title = "Skopírované!";
                btn.innerHTML = IKONA_HOTOVO;
                setTimeout(() => {
                    btn.classList.remove("copied");
                    btn.title = "Kopírovať";
                    btn.innerHTML = IKONA_KOPIROVAT;
                }, 1500);
            });
        });

        pre.appendChild(btn);
    });
}

// Pravý panel "On this page" – odkazy na nadpisy h2 v aktuálnej sekcii.
// URL #hash používa smerovanie sekcií, preto odkazy len posúvajú stránku.
function vytvorObsahStranky() {
    tocNav.innerHTML = "";
    const nadpisy = obsah.querySelectorAll("h2");

    nadpisy.forEach(h2 => {
        h2.id = "h-" + slug(h2.textContent);
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = "#" + location.hash.slice(1);
        a.textContent = h2.textContent;
        a.addEventListener("click", e => {
            e.preventDefault();
            h2.scrollIntoView({ behavior: "smooth" });
        });
        li.appendChild(a);
        tocNav.appendChild(li);
    });

    toc.hidden = nadpisy.length === 0;
    zvyrazniNadpis();
}

// Zvýraznenie kapitoly v pravom paneli podľa pozície na stránke
function zvyrazniNadpis() {
    const nadpisy = [...obsah.querySelectorAll("h2")];
    const hranica = 120; // px pod hlavičkou
    let aktivny = -1;
    nadpisy.forEach((h2, i) => {
        if (h2.getBoundingClientRect().top <= hranica) aktivny = i;
    });
    // na konci stránky zvýrazni poslednú kapitolu
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
        aktivny = nadpisy.length - 1;
    }
    tocNav.querySelectorAll("a").forEach((a, i) => a.classList.toggle("active", i === aktivny));
}

window.addEventListener("scroll", zvyrazniNadpis, { passive: true });

// Načítanie obsahu sekcie zo súboru sekcie/<slug>.html
function nacitajObsah(nazovSuboru) {
    fetch("sekcie/" + nazovSuboru + ".html")
        .then(res => {
            if (!res.ok) throw new Error(res.status);
            return res.text();
        })
        .then(html => {
            // ignoruj odpoveď, ak medzitým používateľ prepol sekciu
            if (location.hash.slice(1) !== nazovSuboru && location.hash) return;
            obsah.innerHTML = html;
            // vložený obsah môže mať atribút hidden – zobraz ho
            obsah.querySelectorAll("[hidden]").forEach(el => el.removeAttribute("hidden"));
            pridajKopirovanie();
            vytvorObsahStranky();
        })
        .catch(() => {
            obsah.innerHTML = "<p>Obsah sekcie sa nepodarilo načítať.</p>";
            vytvorObsahStranky();
        });
}

// Vygenerovanie položiek sidebaru
sekcie.forEach(nazov => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "#" + slug(nazov);
    a.textContent = nazov;
    li.appendChild(a);
    nav.appendChild(li);
});

// Zvýraznenie aktívnej položky podľa URL (#hash)
function nastavAktivnu() {
    const hash = location.hash.slice(1) || slug(sekcie[0]);
    let aktivny = null;

    nav.querySelectorAll("a").forEach(a => {
        const jeAktivny = a.hash.slice(1) === hash;
        a.classList.toggle("active", jeAktivny);
        if (jeAktivny) aktivny = a;
    });

    if (!aktivny) return;

    nadpis.textContent = aktivny.textContent;
    drobcek.textContent = aktivny.textContent;
    document.title = aktivny.textContent + " — pandas";
    nacitajObsah(hash);
    aktivny.scrollIntoView({ block: "nearest" });
    window.scrollTo(0, 0);
}

window.addEventListener("hashchange", nastavAktivnu);
nastavAktivnu();