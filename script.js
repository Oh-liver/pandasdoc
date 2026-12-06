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
    "Overview: basic pandas functions"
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
        })
        .catch(() => {
            content.innerHTML = "<p>The section content could not be loaded.</p>";
            buildPageToc();
        });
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