import { initializeResearchFeed } from "./app.js";
import { escapeHtml, renderImage, safeUrl } from "./ui.js";

// Edit profile copy and links here. The portrait is shared with the sidebar.
export const profile = {
  name: "Souryabrata Mohapatra",
  role: "Assistant Professor",
  department: "Department of Economics",
  institution: "IIT Jodhpur",
  image: "sourya.webp",
  heading: "Hello and welcome!",
  paragraphs: [
    "I am an Assistant Professor in the Department of Economics at IIT Jodhpur. I completed my PhD in Economics from the University of Auckland Business School.",
    "My research examines climate risks, agricultural transformation, circular systems, energy transitions, and distress migration, particularly in contexts shaped by structural development challenges.",
    "Teaching is one of the most fulfilling aspects of my work. I especially enjoy teaching microeconomics, environmental economics, and econometrics."
  ],
  interests: ["Applied Economics", "Agricultural Transformation", "Just Migration", "Green Transition", "Climate Change"],
  news: ["News 1 research examines climate risks, agricultural transformation and circular systems.", "News 2 environmental economics, and econometrics", "News 3", "News 4"],
  links: [
    { label: "Email", icon: "mail.webp", href: "mailto:smohapatra@iitj.ac.in" },
    { label: "CV", icon: "cv.webp", href: "https://drive.google.com/file/d/1U140KvmDrV1PHdIoye6PJWZWILVVoAxL/view?usp=sharing" },
    { label: "Google Scholar", icon: "scholar.webp", href: "https://scholar.google.com/citations?user=TKbYqt0AAAAJ&hl=en" },
    { label: "LinkedIn", icon: "linkedin.webp", href: "https://www.linkedin.com/in/souryabrata" },
    { label: "ORCID", icon: "iD.webp", href: "https://orcid.org/0000-0002-3627-8739" },
    { label: "GitHub", icon: "github.webp", href: "https://github.com/souryabrata-mohapatra" }
  ],

};

export function renderProfileLinks() {
  return profile.links.map(({ label, icon, href }) =>
    `<a href="${safeUrl(href)}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" class="social-icon"${href.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener noreferrer"'}>${renderImage(`icons/${icon}`, "", { className: "social-icon-image" })}</a>`
  ).join("");
}

export function renderBio() {
  return `<section id="bio" class="page-section bio-section" aria-labelledby="bio-title">
    <div class="bio-details">
      <div class="bio-introduction">
        <h2 id="bio-title" class="page-title" tabindex="-1">${escapeHtml(profile.heading)}</h2>
        <div class="bio-copy">${profile.paragraphs.map((text) => `<p>${escapeHtml(text)}</p>`).join("")}</div>
        <section class="news-section" aria-labelledby="news-title">
          <div class="info-ticker" data-ticker="news" role="region" aria-labelledby="news-title">
            <h2 id="news-title" class="info-ticker-title">News</h2>
            <div class="info-ticker-window">
              <div class="info-ticker-track" aria-live="polite">
                ${profile.news.map((item, index) => `<p class="info-ticker-item${index === 0 ? " is-current" : ""}" title="${escapeHtml(item)}"${index === 0 ? "" : ' aria-hidden="true"'}><span>${escapeHtml(item)}</span></p>`).join("")}
              </div>
            </div>
          </div>
        </section>
      </div>
      <aside class="interest-list" aria-labelledby="research-interests-title">
        <h2 id="research-interests-title" class="section-title interest-title">Research Interests</h2>
        <div class="interest-orbit" role="img" aria-label="Applied Economics connected to agricultural transformation, climate change, green transition, and just migration">
          <strong class="interest-core">Applied Economics</strong>
          <div class="keyword-stack">
            ${profile.interests.filter((interest) => interest !== "Applied Economics").map((interest, index) => `<span class="keyword${index === 0 ? " is-emphasized" : ""}" data-keyword-index="${index}" tabindex="0">${escapeHtml(interest)}</span>`).join("")}
          </div>
        </div>
      </aside>
    </div>
    <div class="research-feed" aria-labelledby="research-feed-title">
      <h2 id="research-feed-title" class="section-title">Scholarly Feed</h2>
      <div id="research-feed"><p class="empty-state" role="status">Loading research feed…</p></div>
    </div>
  </section>`;
}

export function mountBio(data, error) {
  initializeNewsTicker('[data-ticker="news"]');
  if (error) {
    document.getElementById("research-feed").innerHTML = '<p class="empty-state" role="status">The research feed is temporarily unavailable. Please try again later.</p>';
    return;
  }
  initializeResearchFeed(data);
  initializeKeywordRotation();
}

function initializeNewsTicker(selector) {
  const ticker = document.querySelector(selector);
  const track = ticker?.querySelector(".info-ticker-track");
  const items = track ? [...track.querySelectorAll(".info-ticker-item")] : [];
  if (items.length < 2) return;

  const itemHeight = items[0].offsetHeight;
  if (!itemHeight) return;
  let advanceTimer = null;
  let isPaused = false;

  const updateVisibleItems = () => {
    [...track.children].forEach((item, index) => {
      item.classList.toggle("is-current", index === 0);
      item.setAttribute("aria-hidden", index > 0 ? "true" : "false");
    });
  };

  const scheduleAdvance = () => {
    window.clearTimeout(advanceTimer);
    if (!isPaused) {
      advanceTimer = window.setTimeout(advance, 3000);
    }
  };

  const advance = () => {
    if (!isPaused) {
      track.style.transform = `translateY(-${itemHeight}px)`;
    }
  };

  track.addEventListener("transitionend", (event) => {
    if (event.target !== track || event.propertyName !== "transform") return;

    track.classList.add("is-resetting");
    track.append(track.firstElementChild);
    track.style.transform = "translateY(0)";
    updateVisibleItems();
    void track.offsetHeight;
    track.classList.remove("is-resetting");
    scheduleAdvance();
  });

  ticker.addEventListener("mouseenter", () => {
    isPaused = true;
    window.clearTimeout(advanceTimer);
  });
  ticker.addEventListener("mouseleave", () => {
    isPaused = false;
    scheduleAdvance();
  });

  scheduleAdvance();
}

function initializeKeywordRotation() {
  const keywords = [...document.querySelectorAll(".keyword-stack .keyword")];
  if (keywords.length < 2) return;
  let activeIndex = 0;
  window.setInterval(() => {
    keywords[activeIndex].classList.remove("is-emphasized");
    activeIndex = (activeIndex + 1) % keywords.length;
    keywords[activeIndex].classList.add("is-emphasized");
  }, 2400);
}
