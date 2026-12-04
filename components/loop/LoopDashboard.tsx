"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Bell,
  ChevronDown,
  CircleDot,
  LayoutDashboard,
  Medal,
  Menu,
  Milestone,
  Settings,
  TrendingUp,
  Trophy,
  Users,
  X,
  LogOut,
  Search,
  Plus,
  Flame,
  CalendarDays,
  Check,
  Circle,
} from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  activityItems,
  loopItems,
  milestones,
  momentumDays,
  type LoopItem,
} from "./loopData";
import {
  getCreatedLoops,
  getCreatedLoopsSnapshot,
  subscribeToCreatedLoops,
} from "./loopStore";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "/loop" },
  { label: "My Loops", icon: CircleDot, href: "/loop/active-loops" },
  { label: "Milestones", icon: Milestone, href: "#milestones" },
  { label: "Progress", icon: TrendingUp, href: "#momentum" },
  { label: "Community", icon: Users, href: "#activity" },
  { label: "Challenges", icon: Trophy, href: "#momentum" },
  { label: "Achievements", icon: Medal, href: "#activity" },
];

function IconButton({
  label,
  children,
  onClick,
  expanded,
}: {
  label: string;
  children: React.ReactNode;
  onClick: () => void;
  expanded?: boolean;
}) {
  return (
    <button
      type="button"
      className="loop-icon-button"
      aria-label={label}
      aria-expanded={expanded}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function LoopCard({ item, expanded, onToggle }: { item: LoopItem; expanded: boolean; onToggle: () => void }) {
  return (
    <motion.article
      layout
      className={`loop-card loop-card--${item.accent}`}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
    >
      <div className="loop-card-head">
        <span className="loop-number">LOOP / {item.number}</span>
        <span className={`loop-status loop-status--${item.status.toLowerCase().replace(" ", "-")}`}>
          <i /> {item.status}
        </span>
      </div>

      <div className="loop-card-main">
        <p className="loop-category">{item.category}</p>
        <h3>{item.title}</h3>
      </div>

      <div className="loop-progress">
        <div className="loop-progress-meta">
          <span>PROGRESS</span>
          <strong>{item.progress}%</strong>
        </div>
        <div className="loop-progress-track" aria-label={`${item.progress}% complete`}>
          <motion.div
            className="loop-progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${item.progress}%` }}
            transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <div className="loop-card-foot">
        <div>
          <span>MILESTONES</span>
          <strong>{item.completedMilestones}/{item.totalMilestones}</strong>
        </div>
        <button type="button" className="loop-details-button" onClick={onToggle} aria-expanded={expanded}>
          {expanded ? "CLOSE" : "DETAILS"} <ArrowUpRight size={15} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            className="loop-expanded"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <span>NEXT MILESTONE</span>
            <p>{item.nextMilestone}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

export default function LoopDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("Overview");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [expandedLoop, setExpandedLoop] = useState<string | null>(null);
  const [loopFilter, setLoopFilter] = useState("ALL");
  useSyncExternalStore(
    subscribeToCreatedLoops,
    getCreatedLoopsSnapshot,
    () => "[]"
  );
  const createdLoops = getCreatedLoops();
  const currentDate = "DECEMBER 04, 2026";

  const createdLoopCards: LoopItem[] = createdLoops.map((loop, index) => ({
    id: loop.id,
    number: String(loopItems.length + index + 1).padStart(2, "0"),
    title: loop.title,
    category: `${loop.category.toUpperCase()} / LOOP`,
    progress: loop.progress,
    completedMilestones: loop.milestones.filter((milestone) => milestone.completed).length,
    totalMilestones: loop.milestones.length,
    status: "IN PROGRESS",
    nextMilestone: loop.milestones.find((milestone) => !milestone.completed)?.title ?? "Set your next milestone",
    accent: "orange",
  }));

  const allLoops = [...loopItems, ...createdLoopCards];
  const averageProgress = allLoops.length
    ? Math.round(allLoops.reduce((total, loop) => total + loop.progress, 0) / allLoops.length)
    : 0;
  const completedMilestones = 12 + createdLoopCards.reduce((total, loop) => total + loop.completedMilestones, 0);
  const createdMilestones = createdLoops.flatMap((loop) =>
    loop.milestones.map((milestone) => ({
      id: milestone.id,
      name: milestone.title,
      loopName: loop.title,
      due: milestone.dueDate,
      status: "UPCOMING" as const,
      priority: "MEDIUM" as const,
    }))
  );
  const createdActivity = createdLoops.slice(-3).reverse().map((loop) => ({
    id: `created-${loop.id}`,
    text: `Created LOOP: ${loop.title}`,
    time: "Just now",
    tone: "orange" as const,
  }));

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredLoops = allLoops.filter((item) => {
    if (loopFilter === "NEAR COMPLETION") return item.progress >= 70;
    if (loopFilter === "IN FOCUS") return item.status === "NEEDS FOCUS";
    return true;
  });

  const handleNav = (label: string) => {
    setActiveNav(label);
    setSidebarOpen(false);
  };

  return (
    <div className="loop-app">
      <aside className={`loop-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="loop-brand-row">
          <Link href="/" className="loop-brand" aria-label="NODE home">
            <Image src="/node-logo-v2.png" alt="NODE" width={84} height={35} priority />
          </Link>
          <button type="button" className="loop-sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close navigation">
            <X size={20} />
          </button>
        </div>
        <p className="loop-brand-tagline">CONNECT. BUILD. LAUNCH.</p>

        <nav className="loop-nav" aria-label="Loop dashboard navigation">
          <p className="loop-nav-label">WORKSPACE</p>
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.label;
            return (
              <a
                key={item.label}
                href={item.href}
                className={`loop-nav-item ${active ? "is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  if (item.href.startsWith("#")) event.preventDefault();
                  handleNav(item.label);
                  if (item.href.startsWith("#")) document.querySelector(item.href)?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <Icon size={18} strokeWidth={1.7} />
                <span>{item.label}</span>
                {active && <i />}
              </a>
            );
          })}
        </nav>

        <div className="loop-profile">
          <button type="button" className="loop-profile-summary" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}>
            <span className="loop-avatar">AM</span>
            <span className="loop-profile-copy">
              <strong>Alex Morgan</strong>
              <small>LOOP MEMBER</small>
            </span>
            <ChevronDown size={16} />
          </button>
          <div className="loop-profile-actions">
            <button type="button"><Settings size={15} /> Settings</button>
            <button type="button"><LogOut size={15} /> Log out</button>
          </div>
        </div>
      </aside>

      {sidebarOpen && <button type="button" className="loop-backdrop" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}

      <div className="loop-shell">
        <header className="loop-topbar">
          <div className="loop-topbar-left">
            <button type="button" className="loop-mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <div>
              <p className="loop-breadcrumb"><span>NODE LOOP</span> / OVERVIEW</p>
              <p className="loop-greeting">Good morning, Alex.</p>
            </div>
          </div>

          <div className="loop-topbar-right">
            <div className="loop-status-indicator"><i /> SYSTEM ACTIVE</div>
            <div className="loop-header-popover-wrap">
              <IconButton label="Notifications" expanded={notificationsOpen} onClick={() => { setNotificationsOpen((open) => !open); setProfileOpen(false); }}>
                <Bell size={18} />
                <span className="loop-notification-dot" />
              </IconButton>
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div className="loop-popover loop-notifications" initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}>
                    <div className="loop-popover-head"><strong>Notifications</strong><span>3 NEW</span></div>
                    <button type="button"><i /><span><strong>Milestone due tomorrow</strong><small>Authentication module</small></span></button>
                    <button type="button"><i /><span><strong>Streak extended</strong><small>You reached 7 active days</small></span></button>
                    <button type="button"><i /><span><strong>Progress updated</strong><small>Full Stack Development is at 72%</small></span></button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="loop-header-popover-wrap">
              <button type="button" className="loop-user-button" onClick={() => { setProfileOpen((open) => !open); setNotificationsOpen(false); }} aria-expanded={profileOpen}>
                <span className="loop-avatar">AM</span>
                <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div className="loop-popover loop-profile-menu" initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}>
                    <div><strong>Alex Morgan</strong><small>alex@node.local</small></div>
                    <button type="button"><Settings size={15} /> Account settings</button>
                    <button type="button"><LogOut size={15} /> Log out</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="loop-main">
          <section className="loop-hero">
            <div className="loop-hero-grid" />
            <div className="loop-hero-content">
              <p className="loop-eyebrow">YOUR EXECUTION SPACE / 01</p>
              <h1>MAKE YOUR<br /><span>NEXT MOVE.</span></h1>
            </div>
            <div className="loop-hero-side">
              <p>Every commitment creates momentum.<br />Every action moves you forward.</p>
              <Link href="/loop/active-loops" className="loop-primary-button">EXPLORE YOUR LOOPS <ArrowUpRight size={16} /></Link>
            </div>
            <div className="loop-hero-index">{currentDate}</div>
          </section>

          <section className="loop-metrics" aria-label="Momentum overview">
            <article>
              <div className="loop-metric-head"><span>ACTIVE LOOPS</span><CircleDot size={16} /></div>
              <strong>{String(allLoops.length).padStart(2, "0")}</strong>
              <p><i /> 2 ON TRACK</p>
            </article>
            <article>
              <div className="loop-metric-head"><span>TOTAL PROGRESS</span><TrendingUp size={16} /></div>
              <strong>{averageProgress}<span>%</span></strong>
              <p><i /> +12% THIS MONTH</p>
            </article>
            <article>
              <div className="loop-metric-head"><span>CURRENT STREAK</span><Flame size={16} /></div>
              <strong>07 <span>DAYS</span></strong>
              <p><i /> PERSONAL BEST: 11</p>
            </article>
            <article>
              <div className="loop-metric-head"><span>COMPLETED MILESTONES</span><Check size={16} /></div>
              <strong>{String(completedMilestones).padStart(2, "0")}</strong>
              <p><i /> 3 THIS WEEK</p>
            </article>
          </section>

          <section id="active-loops" className="loop-section">
            <div className="loop-section-head">
              <div>
                <p className="loop-eyebrow">01 / YOUR COMMITMENTS</p>
                <h2>ACTIVE LOOPS</h2>
              </div>
              <div className="loop-section-actions">
                <div className="loop-filter" role="tablist" aria-label="Filter loops">
                  {["ALL", "IN FOCUS", "NEAR COMPLETION"].map((filter) => (
                    <button key={filter} type="button" role="tab" aria-selected={loopFilter === filter} className={loopFilter === filter ? "is-active" : ""} onClick={() => setLoopFilter(filter)}>{filter}</button>
                  ))}
                </div>
                <Link href="/loop/create" className="loop-add-button" aria-label="Create a loop"><Plus size={17} /> <span>NEW LOOP</span></Link>
              </div>
            </div>

            {filteredLoops.length > 0 ? (
              <div className="loop-card-grid">
                {filteredLoops.map((item) => (
                  <LoopCard key={item.id} item={item} expanded={expandedLoop === item.id} onToggle={() => setExpandedLoop(expandedLoop === item.id ? null : item.id)} />
                ))}
              </div>
            ) : (
              <div className="loop-empty"><Circle size={24} /><h3>No loops match this view</h3><p>Try another filter to see your commitments.</p></div>
            )}
          </section>

          <div className="loop-detail-grid">
            <section id="milestones" className="loop-panel loop-milestones">
              <div className="loop-panel-head">
                <div><p className="loop-eyebrow">02 / NEXT MOVES</p><h2>UPCOMING MILESTONES</h2></div>
                <button type="button" aria-label="Search milestones"><Search size={17} /></button>
              </div>
              <div className="loop-timeline">
                {[...milestones, ...createdMilestones].slice(0, 5).map((milestone, index) => (
                  <article key={milestone.id}>
                    <div className="loop-timeline-marker"><span>{String(index + 1).padStart(2, "0")}</span></div>
                    <div className="loop-timeline-content">
                      <div><h3>{milestone.name}</h3><span className={`loop-priority loop-priority--${milestone.priority.toLowerCase()}`}>{milestone.priority}</span></div>
                      <p>{milestone.loopName}</p>
                    </div>
                    <div className="loop-timeline-due"><CalendarDays size={14} /><span>{milestone.due}</span></div>
                  </article>
                ))}
              </div>
            </section>

            <section id="activity" className="loop-panel loop-activity">
              <div className="loop-panel-head">
                <div><p className="loop-eyebrow">03 / RECENT SIGNAL</p><h2>EXECUTION ACTIVITY</h2></div>
              </div>
              <div className="loop-activity-list">
                {[...createdActivity, ...activityItems].slice(0, 4).map((item) => (
                  <article key={item.id}>
                    <i className={`loop-activity-dot loop-activity-dot--${item.tone}`} />
                    <div><p>{item.text}</p><span>{item.time}</span></div>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <section id="momentum" className="loop-panel loop-momentum">
            <div className="loop-panel-head">
              <div><p className="loop-eyebrow">04 / CONSISTENCY</p><h2>MOMENTUM</h2></div>
              <div className="loop-momentum-streak"><Flame size={16} /><strong>7 DAY STREAK</strong></div>
            </div>
            <div className="loop-momentum-body">
              <div className="loop-consistency">
                {momentumDays.map((day, index) => (
                  <div className="loop-day" key={`${day.day}-${index}`}>
                    <div className="loop-day-track"><motion.i initial={{ height: 0 }} whileInView={{ height: `${day.value}%` }} viewport={{ once: true }} transition={{ duration: 0.7, delay: index * 0.06 }} /></div>
                    <span>{day.day}</span>
                  </div>
                ))}
              </div>
              <div className="loop-momentum-summary">
                <div><span>WEEKLY COMPLETION</span><strong>78%</strong></div>
                <div className="loop-week-ring" aria-label="78 percent weekly completion"><span>78</span></div>
                <p>Highest output this week:<br /><strong>THURSDAY</strong></p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
