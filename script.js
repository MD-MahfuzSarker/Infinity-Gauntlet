const root=document.documentElement;const toggle=document.getElementById("themeToggle");const icon=toggle.querySelector(".toggle-icon");const label=toggle.querySelector(".toggle-label");const menu=document.getElementById("menuToggle");const nav=document.getElementById("nav");
function setTheme(theme){root.dataset.theme=theme;const day=theme==="day";icon.textContent=day?"☀":"☾";label.textContent=day?"Day":"Night";toggle.setAttribute("aria-label",day?"Switch to night mode":"Switch to day mode");document.querySelector('meta[name="theme-color"]').content=day?"#a8d8ea":"#080d20";try{localStorage.setItem("ig-theme",theme)}catch(e){}}
let saved="night";try{saved=localStorage.getItem("ig-theme")||"night"}catch(e){}setTheme(saved);toggle.addEventListener("click",()=>setTheme(root.dataset.theme==="night"?"day":"night"));menu.addEventListener("click",()=>nav.classList.toggle("open"));nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");nav.querySelectorAll("a").forEach(x=>x.classList.remove("active"));a.classList.add("active")}));document.getElementById("year").textContent=new Date().getFullYear();

/*  
   RESEARCH UPDATES CRUD SYSTEM
  */

// LocalStorage key
const STORAGE_KEY = "infinity-research-updates";

// Initial Research Data
const defaultUpdates = [
    {
        id: 1,
        title: "Understanding Zero-Day Vulnerabilities",
        description: "A foundational research note exploring the lifecycle, impact and responsible handling of zero-day vulnerabilities.",
        category: "Vulnerability Analysis"
    },
    {
        id: 2,
        title: "From Discovery to Disclosure",
        description: "A structured look at documenting findings, assessing impact and communicating security issues responsibly.",
        category: "Case Study"
    }
];

// Load saved data
function loadUpdates() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved !== null) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (error) {
        console.error("Could not load research updates:", error);
    }

    return [...defaultUpdates];
}

// Research data
let researchUpdates = loadUpdates();

// Save data
function saveUpdates() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(researchUpdates)
        );
    } catch (error) {
        alert("Could not save data in this browser.");
        console.error(error);
    }
}

// Render all cards
function renderUpdates() {

    const updatesGrid = document.getElementById("updatesGrid");

    updatesGrid.innerHTML = "";

    if (researchUpdates.length === 0) {
        updatesGrid.innerHTML = `
            <div class="empty-updates">
                <h3>No Research Updates Yet</h3>
                <p>Click the button below to add your first research update.</p>
            </div>
        `;
        return;
    }

    researchUpdates.forEach((update, index) => {

        const card = document.createElement("article");
        card.className = "update-card";

        card.innerHTML = `
            <div class="update-visual visual-one">
                <span>0x${String(index + 1).padStart(2, "0")}</span>
                <div class="visual-lock">◈</div>
                <small>RESEARCH UPDATE</small>
            </div>

            <div class="update-body">

                <div class="update-meta">
                    <span class="update-category"></span>
                    <span>RESEARCH NOTE</span>
                </div>

                <h3 class="update-title"></h3>

                <p class="update-description"></p>

                <div class="update-actions">
                    <button class="edit-update">✎ Edit</button>
                    <button class="delete-update">✕ Delete</button>
                </div>

            </div>
        `;

        // Insert user content safely
        card.querySelector(".update-category").textContent =
            update.category;

        card.querySelector(".update-title").textContent =
            update.title;

        card.querySelector(".update-description").textContent =
            update.description;

        // Edit button
        card.querySelector(".edit-update").addEventListener("click", () => {
            editUpdate(update.id);
        });

        // Delete button
        card.querySelector(".delete-update").addEventListener("click", () => {
            deleteUpdate(update.id);
        });

        updatesGrid.appendChild(card);
    });
}

// Add new update
function addUpdate() {

    const title = prompt("Enter research title:");

    if (title === null || title.trim() === "") {
        return;
    }

    const description = prompt("Enter research description:");

    if (description === null || description.trim() === "") {
        return;
    }

    const category = prompt(
        "Enter category:",
        "Vulnerability Analysis"
    );

    if (category === null || category.trim() === "") {
        return;
    }

    const newUpdate = {
        id: Date.now(),
        title: title.trim(),
        description: description.trim(),
        category: category.trim()
    };

    researchUpdates.unshift(newUpdate);

    saveUpdates();
    renderUpdates();
}

// Edit update
function editUpdate(id) {

    const update = researchUpdates.find(item => item.id === id);

    if (!update) return;

    const newTitle = prompt("Edit research title:", update.title);

    if (newTitle === null || newTitle.trim() === "") {
        return;
    }

    const newDescription = prompt(
        "Edit research description:",
        update.description
    );

    if (newDescription === null || newDescription.trim() === "") {
        return;
    }

    const newCategory = prompt(
        "Edit category:",
        update.category
    );

    if (newCategory === null || newCategory.trim() === "") {
        return;
    }

    update.title = newTitle.trim();
    update.description = newDescription.trim();
    update.category = newCategory.trim();

    saveUpdates();
    renderUpdates();
}

// Delete update
function deleteUpdate(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this research update?"
    );

    if (!confirmDelete) return;

    researchUpdates = researchUpdates.filter(
        item => item.id !== id
    );

    saveUpdates();
    renderUpdates();
}

// Add button event
document.getElementById("addUpdateBtn").addEventListener("click", addUpdate);

// Show saved cards when page loads
renderUpdates();


/*  
   EXISTING HIGHLIGHT & PRINCIPLE ADD
   Keep their original functionality
  */

const copy = {
    highlight: [
        "New Research Finding",
        "A new research highlight can be added here. Replace this sample text with verified information."
    ],
    principle: [
        "New Research Principle",
        "Describe a research value or working principle here."
    ]
};

document.querySelectorAll('[data-add="highlight"], [data-add="principle"]')
    .forEach(btn => {

        btn.addEventListener("click", () => {

            const type = btn.dataset.add;

            const title = prompt(
                "Enter a title for the new " + type + " item:",
                copy[type][0]
            );

            if (!title) return;

            const description = prompt(
                "Enter a short description:",
                copy[type][1]
            );

            if (description === null) return;

            const card = document.createElement("article");

            card.className = type === "highlight"
                ? "highlight-card"
                : "principle-card";

            card.innerHTML = type === "highlight"
                ? '<span class="card-index">NEW</span><span class="card-symbol">◈</span><h3></h3><p></p>'
                : '<div class="principle-icon">✳</div><h3></h3><p></p>';

            card.querySelector("h3").textContent = title;
            card.querySelector("p").textContent = description;

            document.getElementById(
                type === "highlight" ? "highlightGrid" : "principleGrid"
            ).appendChild(card);

        });

    });

const sections=[...document.querySelectorAll("main section[id]")];const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){nav.querySelectorAll("a").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+entry.target.id))}}),{rootMargin:"-35% 0px -55% 0px"});sections.forEach(s=>observer.observe(s));


// Scroll Progress Indicator
const scrollProgress = document.getElementById("scrollProgress");

function updateScrollProgress() {

    const scrollTop = window.scrollY;

    const scrollHeight =
        document.documentElement.scrollHeight -
        window.innerHeight;

    const progress = scrollHeight > 0
        ? (scrollTop / scrollHeight) * 100
        : 0;

    if (scrollProgress) {
        scrollProgress.style.width = progress + "%";
    }
}

// Update while scrolling
window.addEventListener("scroll", updateScrollProgress, {
    passive: true
});

// Update when page loads
updateScrollProgress();



/*  
   TEAM CARD TOGGLE
  */

const teamIntroCard = document.getElementById("teamIntroCard");
const teamMembers = document.getElementById("teamMembers");

if (teamIntroCard && teamMembers) {

    teamIntroCard.addEventListener("click", () => {

        teamMembers.classList.toggle("show");

        const exploreText = teamIntroCard.querySelector(".team-explore");

        if (teamMembers.classList.contains("show")) {
            exploreText.textContent = "HIDE TEAM ↑";
        } else {
            exploreText.textContent = "EXPLORE TEAM ↗";
        }

    });

}


/*  
   CONNECT FORM FUNCTIONALITY
  */

(function () {

    const contactForm = document.getElementById("contactForm");

    if (!contactForm) return;

    contactForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document.getElementById("contactName").value.trim();

        const email = document.getElementById("contactEmail").value.trim();

        const subject = document.getElementById("contactSubject").value.trim();

        const message = document.getElementById("contactMessage").value.trim();

        if (!name || !email || !subject || !message) {
            alert("Please complete all fields.");
            return;
        }

        const receiver = "digontotopu@gmail.com";

        const emailSubject = encodeURIComponent(
            "[INFINITY GAUNTLET] " + subject
        );

        const emailBody = encodeURIComponent(
            "Name: " + name +
            "\nEmail: " + email +
            "\n\nMessage:\n" + message
        );

        const mailtoLink =
            "mailto:" + receiver +
            "?subject=" + emailSubject +
            "&body=" + emailBody;

        window.location.href = mailtoLink;

    });

})();
