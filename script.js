/*
 * Infinity Gauntlet - Zero-Day Labs
 * Copyright (c) 2026 Digonto Roy Topu, Jihad Hasan, and Mahfuz Sarker Mahi
 * All Rights Reserved. Unauthorized use, copying, or distribution is prohibited.
 */
const root=document.documentElement;const toggle=document.getElementById("themeToggle");const icon=toggle.querySelector(".toggle-icon");const label=toggle.querySelector(".toggle-label");const menu=document.getElementById("menuToggle");const nav=document.getElementById("nav");
function setTheme(theme){root.dataset.theme=theme;const day=theme==="day";icon.textContent=day?"☀":"☾";if(label)label.textContent=day?"Day":"Night";toggle.setAttribute("aria-label",day?"Switch to night mode":"Switch to day mode");document.querySelector('meta[name="theme-color"]').content=day?"#a8d8ea":"#080d20";try{localStorage.setItem("ig-theme",theme)}catch(e){}}
let saved="night";try{saved=localStorage.getItem("ig-theme")||"night"}catch(e){}setTheme(saved);toggle.addEventListener("click",()=>setTheme(root.dataset.theme==="night"?"day":"night"));menu.addEventListener("click",()=>nav.classList.toggle("open"));nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");nav.querySelectorAll("a").forEach(x=>x.classList.remove("active"));a.classList.add("active")}));document.getElementById("year").textContent=new Date().getFullYear();
// Edit mode: card add/edit works only after admin login (set on the Login page).
try{if(localStorage.getItem("ig-admin")==="1")document.body.classList.add("admin");}catch(e){}
const copy={highlight:["New Research Finding","A new research highlight can be added here. Replace this sample text with verified information."],principle:["New Research Principle","Describe a research value or working principle here."],update:["New Research Update","Add a short summary of a research article, case study or technical report here."]};
document.querySelectorAll("[data-add]").forEach(btn=>btn.addEventListener("click",()=>{if(!document.body.classList.contains("admin")){alert("Please log in as admin (Login page) to add cards.");return;}const type=btn.dataset.add;const title=prompt("Enter a title for the new "+type+" item:",copy[type][0]);if(!title)return;const description=prompt("Enter a short description:",copy[type][1]);if(description===null)return;let card;if(type==="update"){card=document.createElement("article");card.className="update-card";card.innerHTML=`<div class="update-visual visual-one"><span>NEW</span><div class="visual-lock">◈</div><small>RESEARCH UPDATE</small></div><div class="update-body"><div class="update-meta"><span>NEW ENTRY</span><span>JUST ADDED</span></div><h3></h3><p></p><a href="#contact" class="read-link">Read research <span>↗</span></a></div>`;card.querySelector("h3").textContent=title;card.querySelector("p").textContent=description;}else{card=document.createElement("article");card.className=type==="highlight"?"highlight-card":"principle-card";card.innerHTML=type==="highlight"?'<span class="card-index">NEW</span><span class="card-symbol">◈</span><h3></h3><p></p>':'<div class="principle-icon">✳</div><h3></h3><p></p>';card.querySelector("h3").textContent=title;card.querySelector("p").textContent=description;}document.getElementById(type==="highlight"?"highlightGrid":type==="principle"?"principleGrid":"updatesGrid").appendChild(card);}));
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


// About -> Developer Team floating modal
(function () {
    const devBtn = document.getElementById("devTeamBtn");
    const devModal = document.getElementById("devModal");
    if (!devBtn || !devModal) return;
    function openModal() {
        devModal.removeAttribute("hidden");
        document.body.classList.add("dev-modal-open");
        devBtn.classList.add("open");
        devBtn.setAttribute("aria-expanded", "true");
    }
    function closeModal() {
        devModal.setAttribute("hidden", "");
        document.body.classList.remove("dev-modal-open");
        devBtn.classList.remove("open");
        devBtn.setAttribute("aria-expanded", "false");
    }
    devBtn.addEventListener("click", openModal);
    devModal.querySelectorAll("[data-dev-close]").forEach(el => el.addEventListener("click", closeModal));
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && !devModal.hasAttribute("hidden")) closeModal();
    });
})();

// Mjolnir hit / impact effect on click
(function () {
    const layer = document.createElement("div");
    layer.className = "hit-layer";
    (document.body || document.documentElement).appendChild(layer);

    function spawnHit(x, y) {
        const flash = document.createElement("span");
        flash.className = "hit-flash";
        flash.style.left = x + "px";
        flash.style.top = y + "px";
        layer.appendChild(flash);
        flash.addEventListener("animationend", () => flash.remove());

        const ring = document.createElement("span");
        ring.className = "hit-ring";
        ring.style.left = x + "px";
        ring.style.top = y + "px";
        layer.appendChild(ring);
        ring.addEventListener("animationend", () => ring.remove());

        const count = 9;
        for (let i = 0; i < count; i++) {
            const spark = document.createElement("span");
            spark.className = "hit-spark" + (i % 2 ? " alt" : "");
            const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.5 - 0.25);
            const dist = 26 + Math.random() * 24;
            spark.style.left = x + "px";
            spark.style.top = y + "px";
            spark.style.setProperty("--dx", Math.cos(angle) * dist + "px");
            spark.style.setProperty("--dy", Math.sin(angle) * dist + "px");
            layer.appendChild(spark);
            spark.addEventListener("animationend", () => spark.remove());
        }
    }

    // Hammer cursor that follows the mouse and swings on click
    const curWrap = document.createElement("div");
    curWrap.className = "cursor-hammer";
    const curImg = document.createElement("img");
    curImg.className = "cursor-hammer-img";
    curImg.src = "assets/cursor/mjolnir-2x.png";
    curImg.alt = "";
    curWrap.appendChild(curImg);
    (document.body || document.documentElement).appendChild(curWrap);
    document.documentElement.classList.add("has-fx-cursor"); // hides the native cursor

    let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    function placeCursor() { curWrap.style.transform = "translate(" + cx + "px," + cy + "px)"; }
    placeCursor();

    window.addEventListener("pointermove", (e) => {
        cx = e.clientX; cy = e.clientY;
        placeCursor();
        curWrap.style.opacity = "1";
    }, { passive: true });
    document.addEventListener("mouseleave", () => { curWrap.style.opacity = "0"; });
    document.addEventListener("mouseenter", () => { curWrap.style.opacity = "1"; });
    curWrap.addEventListener("animationend", () => curWrap.classList.remove("strike"));

    window.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return; // left click / touch only
        cx = e.clientX; cy = e.clientY;
        placeCursor();
        curWrap.style.opacity = "1";
        curWrap.classList.remove("strike");
        void curWrap.offsetWidth;                 // restart the swing animation
        curWrap.classList.add("strike");          // the cursor hammer swings & hits
        setTimeout(() => spawnHit(cx, cy), 200);  // impact burst at the moment it lands
    }, { passive: true });
})();


/* ===== Merged from v2: Team toggle + Connect form ===== */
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

        const receiver = "support.infinity.gauntlet@gmail.com";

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
