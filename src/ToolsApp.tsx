import ToolLoadBoundary from "./components/ToolLoadBoundary";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  Blocks,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Heart,
  Home,
  Languages,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { useLanguageStore } from "@/shared/languageStore";
import { useModalA11y } from "@/shared/useModalA11y";
import {
  categories,
  toolCatalog,
  filterTools,
  toolPath,
  popularTools,
  type CategoryId,
  type Tool,
} from "./catalog";
import { useCountUp } from "./hooks/useCountUp";
import { useToolRoute } from "./hooks/useToolRoute";
import { useToolsPreferences } from "./store";

// The account form brings in the Supabase client, so it loads after the first paint. The collapsible
// panel itself stays in place, so a click made before the form arrives is never lost.
const AccountContent = lazy(() => import("./components/AccountPanel").then((module) => ({ default: module.AccountContent })));
const ToolWorkspace = lazy(() => import("./components/ToolWorkspace"));

export default function ToolsApp() {
  const { language, setLanguage } = useLanguageStore();
  const {
    theme,
    toggleTheme,
    favorites,
    toggleFavorite,
    recent,
    recordRecent,
    clearRecent,
    privacyNoteHidden,
    setPrivacyNoteHidden,
  } = useToolsPreferences();
  const text = (en: string, th: string) => (language === "th" ? th : en);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId>("all");
  const [view, setView] = useState<"home" | "all" | "favorites">("home");
  const [sort, setSort] = useState("recommended");
  const [mobileOpen, setMobileOpen] = useState(false);
  const toolTitle = useCallback((tool: Tool) => tool.name[language], [language]);
  const { activeTool, openTool, closeTool, setDirty } = useToolRoute(
    toolTitle,
    text(
      "Leave this tool? Your unsaved work will be lost.",
      "ออกจากเครื่องมือนี้หรือไม่? งานที่ยังไม่ได้บันทึกจะหายไป",
    ),
  );
  // Modified clicks stay with the browser, so a tool can open in a new tab or window.
  const followToolLink = (event: MouseEvent<HTMLAnchorElement>, tool: Tool, search?: string) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.currentTarget.focus();
    openTool(tool, search);
  };
  const activeToolId = activeTool?.id;
  useEffect(() => {
    if (activeToolId) recordRecent(activeToolId);
  }, [activeToolId, recordRecent]);
  const searchRef = useRef<HTMLInputElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  useModalA11y({
    open: mobileOpen,
    onClose: () => setMobileOpen(false),
    containerRef: sidebarRef,
  });
  const tools = filterTools(
    query,
    category,
    favorites,
    view === "favorites",
    sort,
    language,
  );
  useEffect(() => {
    document.documentElement.lang = language;
    const shortcut = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k" &&
        !activeTool &&
        !mobileOpen
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [language, activeTool, mobileOpen]);
  const scrollToList = () =>
    requestAnimationFrame(() =>
      document.getElementById("tool-list")?.scrollIntoView({ block: "start" }),
    );
  const navigate = (next: typeof view, nextCategory: CategoryId = "all") => {
    setView(next);
    setCategory(nextCategory);
    setQuery("");
    setMobileOpen(false);
  };
  // Choosing a category keeps the current page (the hero stays on Home) and brings the list into view.
  const selectCategory = (next: CategoryId) => {
    setCategory(next);
    setQuery("");
    setMobileOpen(false);
    if (view === "favorites") setView("all");
    scrollToList();
  };
  const toolCount = toolCatalog.length;
  const categoryCount = categories.length - 1;
  const countOf = (id: CategoryId) =>
    id === "all" ? toolCount : toolCatalog.filter((tool) => tool.category === id).length;
  const animatedTools = useCountUp(toolCount);
  const animatedCategories = useCountUp(categoryCount);
  // Feeds the card spotlight with the pointer position, relative to the hovered card.
  const trackSpotlight = (event: MouseEvent<HTMLElement>) => {
    const card = (event.target as HTMLElement).closest<HTMLElement>(".tool-card");
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - box.left}px`);
    card.style.setProperty("--my", `${event.clientY - box.top}px`);
  };
  return (
    <div className="tools-app">
      <a className="skip-link" href="#tools-main">
        {text("Skip to tools", "ข้ามไปยังเครื่องมือ")}
      </a>
      {mobileOpen && (
        <button
          className="sidebar-backdrop"
          aria-label={text("Close menu", "ปิดเมนู")}
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        ref={sidebarRef}
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen || undefined}
        className={`sidebar ${mobileOpen ? "is-open" : ""}`}
        aria-label={text("Main navigation", "เมนูหลัก")}
      >
        <a
          className="brand"
          href="/"
          aria-label={text("Nexus Tools home", "หน้าแรก Nexus Tools")}
          onClick={(event) => { event.preventDefault(); navigate("home"); }}
        >
          <span className="brand-mark">N</span>
          <span>
            Nexus <b>Tools</b>
          </span>
        </a>
        <button
          className="mobile-close icon-button"
          aria-label={text("Close menu", "ปิดเมนู")}
          onClick={() => setMobileOpen(false)}
        >
          <X size={18} />
        </button>
        <nav className="primary-nav">
          {(
            [
              { id: "home", icon: Home, en: "Home", th: "หน้าหลัก" },
              {
                id: "all",
                icon: Blocks,
                en: "All tools",
                th: "เครื่องมือทั้งหมด",
              },
              {
                id: "favorites",
                icon: Heart,
                en: "Favorites",
                th: "รายการโปรด",
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              className={view === item.id ? "nav-item active" : "nav-item"}
              aria-current={view === item.id ? "page" : undefined}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={19} />
              <span>{text(item.en, item.th)}</span>
              {item.id === "favorites" && <small>{favorites.length}</small>}
              {view === item.id && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="nav-divider" />
        <p className="nav-label">
          {text("YOUR TOOLKIT", "หมวดหมู่เครื่องมือ")}
        </p>
        <nav className="category-nav">
          {categories
            .filter((item) => item.id !== "all")
            .map((item) => (
              <button
                key={item.id}
                className={`nav-item tone-${item.color} ${category === item.id ? "selected" : ""}`}
                onClick={() => selectCategory(item.id)}
                aria-pressed={category === item.id}
              >
                <item.icon size={18} />
                <span>{item.name[language]}</span>
                <small>{countOf(item.id)}</small>
              </button>
            ))}
        </nav>
        <div className="sidebar-bottom">
          {privacyNoteHidden ? (
            <button
              className="nav-item"
              onClick={() => setPrivacyNoteHidden(false)}
            >
              <ShieldCheck size={18} />
              {text("Show privacy note", "แสดงโน้ตความเป็นส่วนตัว")}
            </button>
          ) : (
          <div className="privacy-note">
            <button
              className="privacy-close icon-button"
              aria-label={text("Dismiss this note", "ปิดการ์ดนี้")}
              onClick={() => setPrivacyNoteHidden(true)}
            >
              <X size={15} />
            </button>
            <ShieldCheck size={21} />
            <strong>
              {text("Your files stay yours.", "ไฟล์ของคุณอยู่กับคุณ")}
            </strong>
            <p>
              {text(
                "Most tools run locally. Nexus media sharing uploads selected files.",
                "เครื่องมือทั่วไปทำงานในเบราว์เซอร์ ส่วนแชร์สื่อ Nexus จะอัปโหลดไฟล์",
              )}
            </p>
          </div>
          )}
          <a
            className="nav-item"
            href="#help"
            onClick={() => setMobileOpen(false)}
          >
            <CircleHelp size={18} />
            {text("Help & information", "ช่วยเหลือและข้อมูล")}
          </a>
          <div className="sidebar-foot">
            NEXUS ECOSYSTEM <span>01</span>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label={text("Open menu", "เปิดเมนู")}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
            <Home size={17} />
            <ChevronRight size={13} />
            <span>
              {view === "favorites"
                ? text("Favorites", "รายการโปรด")
                : text("Workspace", "พื้นที่ทำงาน")}
            </span>
          </div>
          <div className="search">
            <Search size={18} />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={text(
                "Find your next tool...",
                "ค้นหาเครื่องมือที่คุณต้องการ...",
              )}
              aria-label={text("Search tools", "ค้นหาเครื่องมือ")}
            />
            {query ? (
              <button
                className="icon-button"
                aria-label={text("Clear search", "ล้างการค้นหา")}
                onClick={() => setQuery("")}
              >
                <X size={16} />
              </button>
            ) : (
              <kbd>Ctrl K</kbd>
            )}
          </div>
          <div className="header-actions">
            <button
              className="language-button"
              aria-label={text("Switch to Thai", "เปลี่ยนเป็นภาษาอังกฤษ")}
              onClick={() => setLanguage(language === "en" ? "th" : "en")}
            >
              <Languages size={17} />
              <span>{language === "th" ? "ไทย" : "English"}</span>
            </button>
            <span className="action-divider" />
            <button
              className="icon-button"
              aria-label={
                theme === "dark"
                  ? text("Use light theme", "ใช้ธีมสว่าง")
                  : text("Use dark theme", "ใช้ธีมมืด")
              }
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </header>
        <main id="tools-main" tabIndex={-1}>
          <details className="account-panel">
            <summary>{text("Nexus account / Cloud sync", "บัญชี Nexus / ซิงก์ข้อมูล")}</summary>
            <Suspense fallback={null}>
              <AccountContent />
            </Suspense>
          </details>
          {view === "home" && !query && (
            <section className="hero">
              <div className="eyebrow reveal" style={{ "--i": 0 } as CSSProperties}>
                <span /> THE NEXUS TOOLKIT
              </div>
              <h1 className="reveal" style={{ "--i": 1 } as CSSProperties}>
                {text("Practical tools.", "เครื่องมือที่ใช่")}
                <br />
                <span>
                  {text(
                    "A simpler way to work.",
                    "เพื่อทุกวันทำงานที่ง่ายขึ้น",
                  )}
                </span>
              </h1>
              <p className="reveal" style={{ "--i": 2 } as CSSProperties}>
                {text(
                  "A considered collection of tools for documents, images and everyday work.",
                  "รวมเครื่องมือสำหรับเอกสาร รูปภาพ และงานประจำวัน ไว้ในที่เดียว",
                )}
              </p>
              <div className="popular-tools reveal" style={{ "--i": 3 } as CSSProperties}>
                <h2 id="popular-heading">{text("Everyday in Thailand", "คนไทยใช้บ่อย")}</h2>
                <ul aria-labelledby="popular-heading">
                  {popularTools.map((item) => {
                    const tool = toolCatalog.find((entry) => entry.id === item.id)!;
                    const group = categories.find((entry) => entry.id === tool.category)!;
                    return (
                      <li key={item.id}>
                        <a
                          className={`popular-card tone-${group.color}`}
                          href={toolPath(tool.id) + (item.search ?? "")}
                          onClick={(event) => followToolLink(event, tool, item.search)}
                        >
                          <span className="popular-icon" aria-hidden="true">
                            <tool.icon size={22} strokeWidth={1.8} />
                          </span>
                          <span className="popular-copy">
                            <strong>{item.name[language]}</strong>
                            <small>{item.hint[language]}</small>
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <ul className="hero-stats reveal" style={{ "--i": 4 } as CSSProperties}>
                <li>
                  <b aria-label={String(toolCount)}>{animatedTools}</b>{" "}
                  {text("tools", "เครื่องมือ")}
                </li>
                <li>
                  <b aria-label={String(categoryCount)}>{animatedCategories}</b>{" "}
                  {text("categories", "หมวดหมู่")}
                </li>
                <li>{text("Most tools run in your browser", "เครื่องมือทั่วไปทำงานในเบราว์เซอร์")}</li>
              </ul>
              <a
                href="#tool-list"
                className="hero-link reveal"
                style={{ "--i": 5 } as CSSProperties}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToList();
                }}
              >
                {text("Find what you need", "เลือกเครื่องมือที่คุณต้องการ")}
                <ArrowDown size={14} />
              </a>
            </section>
          )}
          <div
            className="category-strip"
            aria-label={text("Tool categories", "หมวดหมู่เครื่องมือ")}
          >
            {categories.map((item, index) => (
              <button
                key={item.id}
                className={`category-tile tone-${item.color} ${category === item.id ? "chosen" : ""}`}
                style={{ "--i": index } as CSSProperties}
                aria-pressed={category === item.id}
                onClick={() => selectCategory(item.id)}
              >
                <span className="category-icon">
                  <item.icon size={29} strokeWidth={1.7} />
                </span>
                <span className="category-name">{item.name[language]}</span>
                <small>
                  {countOf(item.id)} {text("tools", "เครื่องมือ")}
                </small>
              </button>
            ))}
          </div>
          <section
            className="recent-tools"
            aria-label={text("Recently used", "ใช้ล่าสุด")}
          >
            <strong>{text("Recently used", "ใช้ล่าสุด")}</strong>
            {recent.length === 0 && (
              <span className="recent-empty">
                {text("Tools you open will appear here.", "เครื่องมือที่คุณเปิดจะแสดงที่นี่")}
              </span>
            )}
            {recent.length > 0 && (<>
              {recent.map((id) => {
                const tool = toolCatalog.find((t) => t.id === id);
                return tool ? (
                  <a
                    key={id}
                    className="recent-chip"
                    href={toolPath(tool.id)}
                    onClick={(event) => followToolLink(event, tool)}
                  >
                    {tool.name[language]}
                  </a>
                ) : null;
              })}
              <button className="recent-clear" onClick={clearRecent}>
                {text("Clear recent", "ล้างรายการล่าสุด")}
              </button>
            </>)}
          </section>
          <section id="tool-list" className="tool-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">
                  {text("MADE FOR YOUR EVERYDAY", "พร้อมช่วยงานของคุณ")}
                </span>
                <h2>
                  {view === "favorites"
                    ? text("Your favorites", "เครื่องมือโปรดของคุณ")
                    : text("Explore tools", "เลือกเครื่องมือสำหรับคุณ")}
                  <span className="count">{tools.length}</span>
                </h2>
              </div>
              <label className="sort-label">
                <span className="sr-only">
                  {text("Sort tools", "เรียงเครื่องมือ")}
                </span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                >
                  <option value="recommended">
                    {text("Recommended", "แนะนำ")}
                  </option>
                  <option value="az">{text("Name A–Z", "ชื่อ ก–ฮ")}</option>
                </select>
                <ChevronDown size={14} />
              </label>
            </div>
            <div className="tool-grid" onMouseMove={trackSpotlight}>
              {tools.map((tool, index) => {
                const group = categories.find(
                  (item) => item.id === tool.category,
                )!;
                return (
                  <article
                    key={tool.id}
                    className={`tool-card tone-${group.color} ${favorites.includes(tool.id) ? "is-saved" : ""}`}
                    style={{ "--i": index % 6 } as CSSProperties}
                  >
                    <a
                      className="tool-card-main"
                      href={toolPath(tool.id)}
                      onClick={(event) => followToolLink(event, tool)}
                      aria-label={`${text("Open", "เปิด")} ${tool.name[language]}`}
                    >
                      <span className="tool-icon">
                        <tool.icon size={21} strokeWidth={1.8} />
                      </span>
                      <h3>{tool.name[language]}</h3>
                      <p>{tool.description[language]}</p>
                      <div className="card-footer">
                        <span>
                          <i />
                          {group.name[language]}
                        </span>
                        <em>
                          {text("Open", "เปิดใช้งาน")}
                          <ArrowRight size={15} />
                        </em>
                      </div>
                    </a>
                    <button
                      className={`favorite-button ${favorites.includes(tool.id) ? "saved" : ""}`}
                      aria-pressed={favorites.includes(tool.id)}
                      aria-label={`${text("Favorite", "รายการโปรด")} ${tool.name[language]}`}
                      onClick={() => toggleFavorite(tool.id)}
                    >
                      <Heart
                        size={17}
                        fill={
                          favorites.includes(tool.id) ? "currentColor" : "none"
                        }
                      />
                    </button>
                  </article>
                );
              })}
            </div>
            {!tools.length && (
              <div className="empty-state">
                <Search size={30} />
                <h3>
                  {view === "favorites" && !query
                    ? text("No favorites yet", "ยังไม่มีรายการโปรด")
                    : text(
                        "No tools match your search",
                        "ไม่พบเครื่องมือที่ตรงกับการค้นหา",
                      )}
                </h3>
                <p>
                  {view === "favorites" && !query
                    ? text(
                        "Tap the heart on a card to save it here.",
                        "กดไอคอนหัวใจที่การ์ดเพื่อบันทึกไว้ที่นี่",
                      )
                    : text(
                        "Try another search or category.",
                        "ลองค้นหาด้วยคำอื่น หรือเปลี่ยนหมวดหมู่",
                      )}
                </p>
                <button
                  className="button secondary"
                  onClick={() => navigate("all")}
                >
                  {text("Show all tools", "ดูเครื่องมือทั้งหมด")}
                </button>
              </div>
            )}
          </section>
          <section id="help" className="faq">
            <div>
              <span className="section-kicker">
                {text("A LITTLE GUIDANCE", "ข้อมูลก่อนเริ่มใช้งาน")}
              </span>
              <h2>{text("Good to know.", "คำถามที่พบบ่อย")}</h2>
              <p>
                {text(
                  "Less friction. More getting things done.",
                  "เข้าใจง่าย พร้อมลงมือทำงาน",
                )}
              </p>
            </div>
            <div className="faq-questions">
              {[
                [
                  text("Do I need an account?", "ต้องสมัครสมาชิกหรือไม่?"),
                  text(
                    "No account is required. Open a tool and get started. Favorites and language preferences are saved on this device.",
                    "ไม่ต้องสมัครสมาชิก เริ่มใช้ได้ทันที รายการโปรดและภาษาจะบันทึกเฉพาะอุปกรณ์นี้",
                  ),
                ],
                [
                  text(
                    "What happens to my files?",
                    "ไฟล์ของฉันถูกส่งไปที่ไหน?",
                  ),
                  text(
                    "Most processing runs in this browser. Nexus media uploads are stored on Vercel and accessible to anyone with their sharing link. Administrators can delete them in the QR tool. Closing a tool clears its inputs, except document history, contacts, invoice drafts and settings you explicitly save on this device. Delete saved drafts/settings using the tool controls. Downloaded files remain on your device.",
                    "เครื่องมือทั่วไปประมวลผลในเบราว์เซอร์ ส่วนอัปโหลดสื่อ Nexus จะเก็บไฟล์บน Vercel ผู้มีลิงก์ดูได้ ผู้ดูแลลบได้ในเครื่องมือ QR ปิดเครื่องมือจะล้างข้อมูล ยกเว้นประวัติเอกสาร สมุดข้อมูล แบบร่างและการตั้งค่าที่คุณเลือกบันทึกบนอุปกรณ์ ซึ่งลบได้จากปุ่มในเครื่องมือ ส่วนไฟล์ดาวน์โหลดจะยังอยู่",
                  ),
                ],
                [
                  text("Are there file limits?", "มีข้อจำกัดของไฟล์หรือไม่?"),
                  text(
                    "Merge/split: 50 MB, 500 pages. PDF page editing and PDF to images: 100 pages. OCR: 20 MB, 10 PDF pages. Images: JPEG, PNG or WebP up to 20 MB and 24 megapixels; batch tools up to 20 files, 50 MB total. Protected PDFs are not supported. Image output is a still image.",
                    "รวม/แยก PDF: 50 MB, 500 หน้า จัดการหน้า PDF และ PDF เป็นรูปภาพ: 100 หน้า OCR: 20 MB, PDF 10 หน้า รูปภาพ JPEG/PNG/WebP ไฟล์ละ 20 MB, 24 ล้านพิกเซล งานเป็นชุดสูงสุด 20 ไฟล์รวม 50 MB ไม่รองรับ PDF ล็อกรหัส ภาพส่งออกเป็นภาพนิ่ง",
                  ),
                ],
              ].map(([question, answer]) => (
                <details key={question} name="faq">
                  <summary>
                    {question}
                    <span aria-hidden="true" />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>
          <footer className="page-footer">
            <span>
              Nexus Tools <i />
              {text("A little more productive.", "ให้ทุกวันทำงานง่ายขึ้น")}
            </span>
            <span>
              {text("Built for everyday work", "ออกแบบเพื่อการทำงานทุกวัน")}
              <span className="footer-dot" />
            </span>
          </footer>
        </main>
      </div>
      {activeTool && (
        <ToolLoadBoundary key={activeTool.id} th={language === "th"} onClose={closeTool}>
          <Suspense
            fallback={
              <div className="loading-notice" role="status">
                {text("Opening tool…", "กำลังเปิดเครื่องมือ…")}
              </div>
            }
          >
            <ToolWorkspace
              tool={activeTool}
              onClose={closeTool}
              onEdit={setDirty}
            />
          </Suspense>
        </ToolLoadBoundary>
      )}
    </div>
  );
}
