const header = document.querySelector("[data-site-header]");
const headerInner = header?.querySelector(".header-inner");
const menu = header?.querySelector(".site-menu");

function syncNavigation() {
  if (!header || !headerInner || !menu) return;

  const menuWasOpen = menu.matches(":popover-open");
  header.classList.add("is-measuring");
  header.classList.add("is-wide");

  const fits = headerInner.scrollWidth <= headerInner.clientWidth;

  header.classList.remove("is-wide");
  if (fits) {
    header.classList.add("is-wide");
    menu.removeAttribute("popover");
  } else {
    menu.setAttribute("popover", "auto");
    if (menuWasOpen && typeof menu.showPopover === "function") {
      menu.showPopover();
    }
  }
  header.classList.remove("is-measuring");
}

let navFrame = 0;
function scheduleNavigationSync() {
  if (navFrame) return;
  navFrame = requestAnimationFrame(() => {
    navFrame = 0;
    syncNavigation();
  });
}

if (header && headerInner && menu) {
  syncNavigation();
  new ResizeObserver(scheduleNavigationSync).observe(headerInner);
  window.addEventListener("resize", scheduleNavigationSync, { passive: true });
  document.fonts?.ready.then(scheduleNavigationSync);
  menu.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (link && menu.matches(":popover-open")) menu.hidePopover();
  });
}

const releaseApi = "https://api.github.com/repos/bahattinercan/wfhelper-tr/releases/latest";

function prettySize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  return `${mb.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB`;
}

async function updateDownloadInfo() {
  if (!("fetch" in window)) return;
  try {
    const response = await fetch(releaseApi, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return;
    const release = await response.json();
    if (!release || typeof release.tag_name !== "string") return;

    const assets = Array.isArray(release.assets) ? release.assets : [];
    const installer = assets.find(
      (asset) =>
        typeof asset?.name === "string" &&
        asset.name.endsWith("-Setup.exe") &&
        typeof asset?.browser_download_url === "string",
    );

    document.querySelectorAll("[data-release-version]").forEach((node) => {
      node.textContent = release.tag_name;
    });

    if (installer) {
      document.querySelectorAll("[data-download-link]").forEach((link) => {
        link.setAttribute("href", installer.browser_download_url);
      });
      const sizeLabel = prettySize(installer.size);
      if (sizeLabel) {
        document.querySelectorAll("[data-release-size]").forEach((node) => {
          node.textContent = sizeLabel;
        });
      }
    }
  } catch {
    // The static release link in the markup remains usable if GitHub is unreachable.
  }
}

if (document.querySelector("[data-download-link]")) {
  void updateDownloadInfo();
}
