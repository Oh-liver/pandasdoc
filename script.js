// List of sections in the sidebar – just add new items here
const sections = [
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
    // School exercises (sekcie/exercise-*.html, source: the cvicenia/ folder)
    "Exercise 3: ETL in data warehouses",
    "Exercise 6: Data understanding and preparation",
    "Exercise 7: Predictive DM methods",
    "Exercise 8: Descriptive DM methods",
    "Overview: basic pandas functions",
    "Exam templates: typical tasks"
];

// "IO tools (text, CSV, HDF5, …)" -> "io-tools-text-csv-hdf5"
// "Exercise 6: Data preparation" -> "exercise-6-data-preparation" (diacritics are removed)
const slug = text => text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const nav = document.getElementById("sidebar-nav");
const titleEl = document.getElementById("content-title");
const content = document.getElementById("content-body");
const breadcrumb = document.getElementById("breadcrumb-current");
const toc = document.getElementById("toc");
const tocNav = document.getElementById("toc-nav");

const ICON_COPY = '<svg viewBox="0 0 16 16"><path d="M0 6.75C0 5.78.78 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"/><path d="M5 1.75C5 .78 5.78 0 6.75 0h7.5C15.22 0 16 .78 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"/></svg>';
const ICON_DONE = '<svg viewBox="0 0 16 16"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>';

// Copy text to the clipboard (with a fallback for older browsers / file://)
function copyText(text) {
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

// Add a "Copy" button to every code example (pre.code-in)
function addCopyButtons() {
    content.querySelectorAll("pre.code-in").forEach(pre => {
        const btn = document.createElement("button");
        btn.className = "copy-btn";
        btn.title = "Copy";
        btn.innerHTML = ICON_COPY;

        btn.addEventListener("click", () => {
            const code = pre.querySelector("code") || pre;
            copyText(code.textContent).then(() => {
                btn.classList.add("copied");
                btn.title = "Copied!";
                btn.innerHTML = ICON_DONE;
                setTimeout(() => {
                    btn.classList.remove("copied");
                    btn.title = "Copy";
                    btn.innerHTML = ICON_COPY;
                }, 1500);
            });
        });

        pre.appendChild(btn);
    });
}

// Right panel "On this page" – links to the h2 headings of the current section.
// The URL #hash is used for section routing, so the links only scroll the page.
function buildPageToc() {
    tocNav.innerHTML = "";
    const headings = content.querySelectorAll("h2");

    headings.forEach(h2 => {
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

    toc.hidden = headings.length === 0;
    highlightHeading();
}

// Highlight the heading in the right panel based on the scroll position
function highlightHeading() {
    const headings = [...content.querySelectorAll("h2")];
    const threshold = 120; // px below the header
    let active = -1;
    headings.forEach((h2, i) => {
        if (h2.getBoundingClientRect().top <= threshold) active = i;
    });
    // at the end of the page highlight the last heading
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
        active = headings.length - 1;
    }
    tocNav.querySelectorAll("a").forEach((a, i) => a.classList.toggle("active", i === active));
}

window.addEventListener("scroll", highlightHeading, { passive: true });

// Load the section content from the file sekcie/<slug>.html
function loadContent(fileName) {
    fetch("sekcie/" + fileName + ".html")
        .then(res => {
            if (!res.ok) throw new Error(res.status);
            return res.text();
        })
        .then(html => {
            // ignore the response if the user has switched sections in the meantime
            if (location.hash.slice(1) !== fileName && location.hash) return;
            content.innerHTML = html;
            // the inserted content may have the hidden attribute – show it
            content.querySelectorAll("[hidden]").forEach(el => el.removeAttribute("hidden"));
            addCopyButtons();
            buildPageToc();
            // opened from a search result -> jump to the found place
            if (pendingHit && pendingHit.slug === fileName) showHit();
        })
        .catch(() => {
            content.innerHTML = "<p>The section content could not be loaded.</p>";
            buildPageToc();
        });
}

// ===================== SEARCH =====================
// On the first open all sections are downloaded and split into parts by h2/h3 headings.
// Every part is one search result: "Section › Heading" + a text snippet.
const searchModal = document.getElementById("search-modal");
const searchInput = document.getElementById("search-input");
const searchStatus = document.getElementById("search-status");
const searchResults = document.getElementById("search-results");
const MAX_RESULTS = 50;

let searchIndex = null;   // Promise with the list of parts
let pendingHit = null;    // result to show after the section is loaded
let selected = 0;         // highlighted result (arrow keys)

// "Príprava Dát" -> "priprava dat"; one char -> one char, so indexes match the original text
function fold(text) {
    let out = "";
    for (const ch of text.split("")) {
        const f = ch.normalize("NFD").charAt(0).toLowerCase();
        out += f.length === 1 ? f : ch;
    }
    return out;
}

const escapeHtml = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Split one section into parts by h2/h3 headings
function indexSection(name, html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const parts = [{ section: name, slug: slug(name), heading: "", headingIndex: -1, text: "" }];
    let headingIndex = -1;

    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.tagName === "H2" || node.tagName === "H3") {
                headingIndex++;
                parts.push({
                    section: name, slug: slug(name),
                    heading: node.textContent.trim(), headingIndex, text: ""
                });
            } else {
                parts[parts.length - 1].text += " ";
            }
        } else if (!node.parentElement.closest("h2, h3")) {
            parts[parts.length - 1].text += node.nodeValue;
        }
    }

    return parts.map(p => {
        p.text = p.text.replace(/\s+/g, " ").trim();
        p.foldedText = fold(p.text);
        p.foldedTitle = fold(p.section + " " + p.heading);
        return p;
    });
}

function loadSearchIndex() {
    if (!searchIndex) {
        searchIndex = Promise.all(sections.map(name =>
            fetch("sekcie/" + slug(name) + ".html")
                .then(res => res.ok ? res.text() : "")
                .then(html => indexSection(name, html))
                .catch(() => [])
        )).then(lists => lists.flat());
    }
    return searchIndex;
}

// Positions [start, end] of all searched words in the text, sorted
function findRanges(text, words) {
    const folded = fold(text);
    const ranges = [];
    words.forEach(w => {
        let i = folded.indexOf(w);
        while (i !== -1) {
            ranges.push([i, i + w.length]);
            i = folded.indexOf(w, i + w.length);
        }
    });
    return ranges.sort((a, b) => a[0] - b[0]);
}

// Wrap the searched words in <mark> (text is escaped)
function highlight(text, words) {
    let out = "", pos = 0;
    findRanges(text, words).forEach(([start, end]) => {
        if (start < pos) start = pos;
        if (start >= end) return;
        out += escapeHtml(text.slice(pos, start)) + "<mark>" + escapeHtml(text.slice(start, end)) + "</mark>";
        pos = end;
    });
    return out + escapeHtml(text.slice(pos));
}

// Short piece of text around the first found word
function snippet(part, words) {
    let first = part.foldedText.length;
    words.forEach(w => {
        const i = part.foldedText.indexOf(w);
        if (i !== -1 && i < first) first = i;
    });
    if (first === part.foldedText.length) first = 0;

    const start = Math.max(0, first - 60);
    const end = Math.min(part.text.length, first + 160);
    return (start > 0 ? "… " : "") + part.text.slice(start, end) + (end < part.text.length ? " …" : "");
}

function countOf(haystack, word) {
    let n = 0, i = haystack.indexOf(word);
    while (i !== -1 && n < 20) { n++; i = haystack.indexOf(word, i + word.length); }
    return n;
}

function runSearch() {
    const query = searchInput.value.trim();
    const words = fold(query).split(/\s+/).filter(Boolean);
    searchResults.innerHTML = "";
    selected = 0;

    if (!words.length) {
        searchStatus.textContent = "Type a function, method or topic, e.g. to_datetime, fillna, groupby, apriori.";
        return;
    }

    loadSearchIndex().then(parts => {
        if (searchInput.value.trim() !== query) return;   // the user kept typing

        const hits = [];
        parts.forEach(p => {
            const all = p.foldedTitle + " " + p.foldedText;
            if (!words.every(w => all.includes(w))) return;
            let score = 0;
            words.forEach(w => {
                if (fold(p.heading).includes(w)) score += 10;
                if (fold(p.section).includes(w)) score += 4;
                score += countOf(p.foldedText, w);
            });
            if (p.foldedText.includes(fold(query))) score += 5;   // whole phrase
            hits.push({ part: p, score });
        });
        hits.sort((a, b) => b.score - a.score);

        searchStatus.textContent = hits.length
            ? `${hits.length} result${hits.length === 1 ? "" : "s"}` + (hits.length > MAX_RESULTS ? ` – showing the first ${MAX_RESULTS}` : "")
            : "No results. Try a shorter or different word.";

        hits.slice(0, MAX_RESULTS).forEach(({ part }, i) => {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.href = "#" + part.slug;
            a.className = i === 0 ? "selected" : "";
            a.innerHTML =
                `<span class="search-result-title">${highlight(part.section, words)}` +
                (part.heading ? ` <span class="search-result-sep">›</span> ${highlight(part.heading, words)}` : "") +
                `</span><span class="search-result-text">${highlight(snippet(part, words), words)}</span>`;
            a.addEventListener("click", e => {
                e.preventDefault();
                openHit(part, words);
            });
            a.addEventListener("mousemove", () => select(i));
            li.appendChild(a);
            searchResults.appendChild(li);
        });
    });
}

function select(i) {
    const links = searchResults.querySelectorAll("a");
    if (!links.length) return;
    selected = (i + links.length) % links.length;
    links.forEach((a, j) => a.classList.toggle("selected", j === selected));
    links[selected].scrollIntoView({ block: "nearest" });
}

function openSearch() {
    searchModal.hidden = false;
    document.body.classList.add("search-open");
    searchInput.focus();
    searchInput.select();
    runSearch();
    loadSearchIndex();
}

function closeSearch() {
    searchModal.hidden = true;
    document.body.classList.remove("search-open");
}

function openHit(part, words) {
    closeSearch();
    pendingHit = { slug: part.slug, headingIndex: part.headingIndex, words };
    if (location.hash.slice(1) === part.slug ||
        (!location.hash && part.slug === slug(sections[0]))) {
        showHit();                       // the section is already open
    } else {
        location.hash = part.slug;       // loadContent calls showHit after loading
    }
}

// Highlight the searched words in the content and scroll to the first one in the found part
function showHit() {
    const hit = pendingHit;
    pendingHit = null;

    content.querySelectorAll("mark.search-hit").forEach(m => m.replaceWith(...m.childNodes));
    content.normalize();

    const marks = [];
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(node => {
        const text = node.nodeValue;
        const ranges = findRanges(text, hit.words);
        if (!ranges.length) return;

        const frag = document.createDocumentFragment();
        let pos = 0;
        ranges.forEach(([start, end]) => {
            if (start < pos) start = pos;
            if (start >= end) return;
            frag.append(text.slice(pos, start));
            const mark = document.createElement("mark");
            mark.className = "search-hit";
            mark.textContent = text.slice(start, end);
            frag.append(mark);
            marks.push(mark);
            pos = end;
        });
        frag.append(text.slice(pos));
        node.replaceWith(frag);
    });

    const heading = hit.headingIndex >= 0 ? content.querySelectorAll("h2, h3")[hit.headingIndex] : null;
    const target = marks.find(m => !heading || heading.contains(m) ||
        (heading.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)) || heading || marks[0];

    if (target) {
        target.scrollIntoView({ block: "center" });
        if (target.matches("mark")) target.classList.add("current");
    }
}

// Opening and closing
document.getElementById("search-open").addEventListener("click", openSearch);
searchModal.addEventListener("click", e => { if (e.target === searchModal) closeSearch(); });
searchInput.addEventListener("input", runSearch);

searchInput.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); select(selected + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); select(selected - 1); }
    else if (e.key === "Enter") {
        const a = searchResults.querySelectorAll("a")[selected];
        if (a) { e.preventDefault(); a.click(); }
    }
});

document.addEventListener("keydown", e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchModal.hidden ? openSearch() : closeSearch();
    } else if (e.key === "/" && !typing && searchModal.hidden) {
        e.preventDefault();
        openSearch();
    } else if (e.key === "Escape" && !searchModal.hidden) {
        closeSearch();
    }
});

// Shortcut label: ⌘ on Mac, Ctrl elsewhere
if (!/Mac|iPhone|iPad/.test(navigator.platform)) {
    document.getElementById("search-kbd-mod").textContent = "Ctrl";
}

// Generate the sidebar items
sections.forEach(name => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "#" + slug(name);
    a.textContent = name;
    li.appendChild(a);
    nav.appendChild(li);
});

// Highlight the active item based on the URL (#hash)
function setActive() {
    const hash = location.hash.slice(1) || slug(sections[0]);
    let active = null;

    nav.querySelectorAll("a").forEach(a => {
        const isActive = a.hash.slice(1) === hash;
        a.classList.toggle("active", isActive);
        if (isActive) active = a;
    });

    if (!active) return;

    titleEl.textContent = active.textContent;
    breadcrumb.textContent = active.textContent;
    document.title = active.textContent + " — pandas";
    loadContent(hash);
    active.scrollIntoView({ block: "nearest" });
    window.scrollTo(0, 0);
}

window.addEventListener("hashchange", setActive);
setActive();