/**
 * LUFFY News World — Post Loader
 * Fetches Markdown files from /content/news/, parses frontmatter,
 * converts body to HTML, and renders the Bento Grid.
 */

// ── Minimal Markdown → HTML converter (no dependencies) ────────────────────
function mdToHtml(md) {
  if (!md) return "";
  return md
    // Headings
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    // Blockquote
    .replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>")
    // Bold / Italic
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    // Paragraphs (double newline)
    .split(/\n{2,}/)
    .map((block) => {
      block = block.trim();
      if (!block) return "";
      if (/^<(h[1-6]|blockquote|ul|ol|li)/.test(block)) return block;
      return `<p>${block.replace(/\n/g, "<br>")}</p>`;
    })
    .join("\n");
}

// ── Parse YAML-like frontmatter ─────────────────────────────────────────────
function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };

  const meta = {};
  match[1].split("\n").forEach((line) => {
    const sep = line.indexOf(":");
    if (sep === -1) return;
    const key = line.slice(0, sep).trim();
    let val = line.slice(sep + 1).trim().replace(/^["']|["']$/g, "");
    if (val === "true") val = true;
    if (val === "false") val = false;
    meta[key] = val;
  });

  return { meta, body: match[2] };
}

// ── Format date ─────────────────────────────────────────────────────────────
function fmtDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

// ── Build a YouTube embed URL from any YouTube link ─────────────────────────
function toEmbedUrl(url) {
  if (!url) return null;
  if (url.includes("/embed/")) return url;
  const id =
    url.match(/youtu\.be\/([^?&]+)/)?.[1] ||
    url.match(/[?&]v=([^&]+)/)?.[1];
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

// ── Fetch the manifest of posts ─────────────────────────────────────────────
// When hosted on GitHub Pages we need a list of files; we ship a posts.json
// manifest that the CMS (or your build step) keeps updated.
// Fallback: try to load individual known slugs for the demo.
async function fetchPostList() {
  try {
    const res = await fetch("/content/news/posts.json");
    if (res.ok) return await res.json(); // array of filenames
  } catch (_) {}

  // Hard-coded demo list (mirrors the sample .md files we shipped)
  return [
    "2025-07-14-grand-line-breakthrough.md",
    "2025-07-13-void-century-denial.md",
    "2025-07-12-devil-fruit-auction.md",
  ];
}

async function loadPost(filename) {
  const url = `/content/news/${filename}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const raw = await res.text();
    const { meta, body } = parseFrontmatter(raw);
    return { ...meta, body, slug: filename.replace(/\.md$/, "") };
  } catch {
    return null;
  }
}

// ── Render helpers ───────────────────────────────────────────────────────────
function categoryBadge(cat) {
  return cat ? `<span class="badge">${cat}</span>` : "";
}

function heroCard(post) {
  const embed = toEmbedUrl(post.videoUrl);
  const media = embed
    ? `<div class="hero-video">
         <iframe src="${embed}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
       </div>`
    : post.featuredImage
    ? `<div class="hero-img" style="background-image:url('${post.featuredImage}')"></div>`
    : `<div class="hero-img hero-placeholder"><span>☠</span></div>`;

  return `
    <article class="bento-hero bento-card" data-slug="${post.slug}">
      ${media}
      <div class="card-body">
        <div class="card-meta">${categoryBadge(post.category)} <time>${fmtDate(post.date)}</time></div>
        <h2 class="card-title hero-title">${post.title}</h2>
        <p class="card-excerpt">${post.excerpt || ""}</p>
        <button class="read-btn" onclick="openModal('${post.slug}')">Read Full Story →</button>
      </div>
    </article>`;
}

function standardCard(post, size = "") {
  const embed = toEmbedUrl(post.videoUrl);
  const thumb = embed
    ? `<div class="card-thumb video-thumb">
         <img src="https://img.youtube.com/vi/${embed.split("/embed/")[1]}/hqdefault.jpg" alt="${post.title}" loading="lazy">
         <span class="play-icon">▶</span>
       </div>`
    : post.featuredImage
    ? `<div class="card-thumb" style="background-image:url('${post.featuredImage}')"></div>`
    : `<div class="card-thumb thumb-placeholder"><span>☠</span></div>`;

  return `
    <article class="bento-card ${size}" data-slug="${post.slug}">
      ${thumb}
      <div class="card-body">
        <div class="card-meta">${categoryBadge(post.category)} <time>${fmtDate(post.date)}</time></div>
        <h3 class="card-title">${post.title}</h3>
        <p class="card-excerpt">${post.excerpt || ""}</p>
        <button class="read-btn ghost" onclick="openModal('${post.slug}')">Read More →</button>
      </div>
    </article>`;
}

// ── Modal ────────────────────────────────────────────────────────────────────
let _posts = [];

function openModal(slug) {
  const post = _posts.find((p) => p.slug === slug);
  if (!post) return;

  const embed = toEmbedUrl(post.videoUrl);
  const videoHtml = embed
    ? `<div class="modal-video">
         <iframe src="${embed}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
       </div>`
    : post.featuredImage
    ? `<img class="modal-hero-img" src="${post.featuredImage}" alt="${post.title}">`
    : "";

  document.getElementById("modal-inner").innerHTML = `
    <div class="modal-head">
      <div class="card-meta">${categoryBadge(post.category)} <time>${fmtDate(post.date)}</time></div>
      <h1 class="modal-title">${post.title}</h1>
    </div>
    ${videoHtml}
    <div class="modal-body-text">${mdToHtml(post.body)}</div>
  `;

  const overlay = document.getElementById("modal-overlay");
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("modal-overlay").classList.remove("open");
  document.body.style.overflow = "";
}

// ── Main entry ───────────────────────────────────────────────────────────────
async function init() {
  const grid = document.getElementById("bento-grid");
  const skeletons = document.getElementById("skeletons");

  const filenames = await fetchPostList();
  const results = await Promise.all(filenames.map(loadPost));
  _posts = results.filter(Boolean).sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  if (skeletons) skeletons.remove();

  if (!_posts.length) {
    grid.innerHTML = `<div class="no-posts">
      <span>☠</span>
      <p>No dispatches yet, Captain.<br>Head to <a href="/admin">/admin</a> to publish your first story.</p>
    </div>`;
    return;
  }

  // First featured post → hero; rest → standard cards
  const featured = _posts.find((p) => p.featured) || _posts[0];
  const rest = _posts.filter((p) => p.slug !== featured.slug);

  let html = heroCard(featured);

  // Lay out remaining cards — alternate wide/normal for visual rhythm
  rest.forEach((post, i) => {
    const size = i % 5 === 0 ? "bento-wide" : "";
    html += standardCard(post, size);
  });

  grid.innerHTML = html;

  // Tick the live clock
  updateClock();
  setInterval(updateClock, 1000);
}

function updateClock() {
  const el = document.getElementById("live-clock");
  if (!el) return;
  el.textContent = new Date().toUTCString().replace(" GMT", " UTC");
}

// Kick off once DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
