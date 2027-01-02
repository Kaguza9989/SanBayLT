"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  Landmark,
  Languages,
  Lock,
  LogOut,
  Menu,
  Moon,
  Presentation,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Sun,
  Type,
  UserRound,
  X,
} from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import { Button } from "./ui/button";
import { Modal } from "./common";
import { TransparencyModal } from "./transparency-modal";
import { AssistantWidget } from "./assistant-widget";
import { QrCodeSvg } from "./qr-code";
import { AppContext } from "@/lib/client";
import {
  TerraWingStoreProvider,
  useTerraWingStore,
  type PortalRole,
} from "@/lib/store";

export function Logo() {
  return (
    <Link prefetch={false} href="/" className="logo">
      <svg viewBox="0 0 52 48" aria-hidden="true">
        <path
          fill="#0864e8"
          d="M2 19C20 19 30 10 51 3 44 16 33 22 20 24l-8 1z"
        />
        <path fill="#00a78d" d="M6 27Q29 27 41 19C34 30 19 35 6 27Z" />
        <path fill="#0864e8" d="M19 34q7-1 13-4L19 46H9Z" />
        <path fill="#00a78d" d="M35 29Q33 40 22 46l6-8z" />
        <circle fill="#f88828" cx="14" cy="10" r="6" />
      </svg>
      <span>
        Terra<b>Wing</b>
        <small>ĐỒNG NAI</small>
      </span>
    </Link>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <TerraWingStoreProvider>
      <ShellInner>{children}</ShellInner>
    </TerraWingStoreProvider>
  );
}

function readSavedDisplay(): [boolean, boolean, boolean] {
  if (typeof window === "undefined") return [false, false, false];
  try {
    const saved = JSON.parse(localStorage.getItem("aero-display") || "[]");
    if (Array.isArray(saved)) {
      return [Boolean(saved[0]), Boolean(saved[1]), Boolean(saved[2])];
    }
  } catch {
    // Ignore parse error
  }
  return [false, false, false];
}

function ShellInner({ children }: { children: React.ReactNode }) {
  const {
    state,
    setAppMode,
    setRole,
    createNewDemoSession,
    joinDemoSession,
    resetDemoSession,
    loginOperational,
    logoutOperational,
  } = useTerraWingStore();

  const path = usePathname();
  const router = useRouter();
  const isDemoStage = path === "/demo";

  const [display, setDisplay] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [dark, large, en] = display;
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showTransparency, setShowTransparency] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [joinInput, setJoinInput] = useState("");
  const [loginEmail, setLoginEmail] = useState("worker@aerolink.test");
  const [loginPass, setLoginPass] = useState("AeroLink!2026");
  const [modalErr, setModalErr] = useState("");
  const [message, setMessage] = useState("");

  const t = (vi: string, enStr: string) => (en ? enStr : vi);

  const applyPrefs = (d: boolean, l: boolean, e: boolean, save = true) => {
    document.documentElement.dataset.theme = d ? "dark" : "light";
    document.documentElement.dataset.size = l ? "large" : "regular";
    document.documentElement.lang = e ? "en" : "vi";
    setDisplay([d, l, e]);
    if (save) {
      try {
        localStorage.setItem("aero-display", JSON.stringify([d, l, e]));
      } catch {
        // Ignore storage errors
      }
    }
  };

  useEffect(() => {
    const [d, l, e] = readSavedDisplay();
    document.documentElement.dataset.theme = d ? "dark" : "light";
    document.documentElement.dataset.size = l ? "large" : "regular";
    document.documentElement.lang = e ? "en" : "vi";
    const raf = window.requestAnimationFrame(() => setDisplay([d, l, e]));
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .catch(() => {});
    }
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(""), 4200);
    return () => clearTimeout(id);
  }, [message]);

  useEffect(() => {
    if (path !== "/") return;
    const header = document.querySelector(".site");
    const raise = () =>
      header?.toggleAttribute("data-raised", window.scrollY > 12);
    raise();
    window.addEventListener("scroll", raise, { passive: true });
    return () => {
      window.removeEventListener("scroll", raise);
      header?.removeAttribute("data-raised");
    };
  }, [path]);

  const isAuthenticatedOperational =
    state.appMode === "operational" && Boolean(state.authUser);

  const authMappedRole: PortalRole | null = state.authUser
    ? state.authUser.role === "admin"
      ? "governance"
      : state.authUser.role === "employer" || state.authUser.role === "school"
        ? "partner"
        : "resident"
    : null;

  // When logged in (Operational mode), lock strictly to the authenticated user's single role!
  const effectiveRole: PortalRole =
    isAuthenticatedOperational && authMappedRole
      ? authMappedRole
      : path === "/partner"
        ? "partner"
        : path === "/governance"
          ? "governance"
          : state.role;

  const switchRole = (nextRole: PortalRole) => {
    if (isAuthenticatedOperational) return;
    setRole(nextRole);
    setMobileMenu(false);
    if (nextRole === "partner") {
      router.push("/partner");
    } else if (nextRole === "governance") {
      router.push("/governance");
    } else {
      if (path === "/partner" || path === "/governance") {
        router.push("/");
      }
    }
  };

  // Strict 1-Role = 1-Focused-Menu: hide irrelevant tabs for Partner & Governance users!
  const navLinks: Array<[string, string]> =
    effectiveRole === "partner"
      ? [
          ["/partner", t("Hồ sơ & Đăng tuyển", "Partner Hub")],
          ["/shield", t("Kiểm tra tin", "Shield")],
          ["/map", t("Bản đồ KCN & Trường", "Area Map")],
          ["/sources", t("Nguồn dữ liệu", "Sources")],
        ]
      : effectiveRole === "governance"
        ? [
            ["/governance", t("Tổng quan Nhân lực", "Workforce Overview")],
            ["/map", t("Bản đồ Quy hoạch", "Regional Map")],
            ["/sources", t("Nguồn & Khảo sát", "Sources & Survey")],
            ["/shield", t("Kiểm tra tin", "Shield")],
          ]
        : [
            ["/", t("Trang chủ", "Home")],
            ["/career", t("Tìm nghề", "Careers")],
            ["/practice", t("Thử nghề", "Try Work")],
            ["/finance", t("Tài chính", "Finance")],
            ["/jobs", t("Việc làm", "Jobs")],
            ["/shield", t("Kiểm tra tin", "Safety")],
            ["/map", t("Bản đồ", "Map")],
            ["/profile", t("Hồ sơ", "My Plan")],
          ];

  const roleDisplayName = (role: PortalRole) =>
    role === "partner"
      ? t("Doanh nghiệp & Trường nghề", "Partner")
      : role === "governance"
        ? t("Cơ quan quản lý (Sở Nội vụ)", "Governance")
        : t("Người dân / Ứng viên", "Resident");

  const portalRoles: Array<{
    id: PortalRole;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "resident",
      label: t("Người dân / Ứng viên", "Resident"),
      shortLabel: t("Người dân", "Resident"),
      icon: <UserRound size={15} />,
    },
    {
      id: "partner",
      label: t("Doanh nghiệp & Trường nghề", "Partner"),
      shortLabel: t("Doanh nghiệp", "Partner"),
      icon: <Building2 size={15} />,
    },
    {
      id: "governance",
      label: t("Cơ quan quản lý", "Governance"),
      shortLabel: t("Quản lý", "Gov"),
      icon: <Landmark size={15} />,
    },
  ];

  const handleJoinSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalErr("");
    const res = await joinDemoSession(joinInput);
    if (!res.ok) {
      setModalErr(res.error || "Không tìm thấy mã phiên.");
      return;
    }
    setJoinInput("");
    setShowSessionModal(false);
    setMessage(
      t("Đã tham gia phiên trải nghiệm đa thiết bị!", "Joined shared demo session!"),
    );
  };

  const handleOperationalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalErr("");
    const res = await loginOperational(loginEmail, loginPass);
    if (!res.ok) {
      setModalErr(res.error || "Đăng nhập không thành công.");
      return;
    }
    setShowLoginModal(false);
    // Navigate straight into the authenticated user's single dedicated workspace
    if (loginEmail.startsWith("admin@")) {
      router.push("/governance");
    } else if (
      loginEmail.startsWith("employer@") ||
      loginEmail.startsWith("school@")
    ) {
      router.push("/partner");
    } else {
      router.push("/career");
    }
    setMessage(
      t(
        "Đã đăng nhập tài khoản — giao diện đã khóa riêng theo đúng chức năng vai trò của bạn.",
        "Signed in — workspace locked to your role.",
      ),
    );
  };

  return (
    <AppContext.Provider
      value={{
        t,
        en,
        notice: setMessage,
        openTransparency: () => setShowTransparency(true),
      }}
    >
      <MotionConfig reducedMotion="user">
        <a className="skip-link" href="#main-content">
          {t("Bỏ qua điều hướng", "Skip navigation")}
        </a>

        {!isDemoStage && (
          <header className="site no-print">
            <div className="wrap between">
              <Logo />

              <nav
                className="wide-nav"
                aria-label={t("Điều hướng chính", "Main navigation")}
              >
                {navLinks.map(([href, name]) => (
                  <Link
                    prefetch={false}
                    className={path === href ? "active" : ""}
                    aria-current={path === href ? "page" : undefined}
                    key={href}
                    href={href}
                  >
                    {name}
                    {path === href && (
                      <motion.span
                        aria-hidden="true"
                        className="nav-indicator"
                        layoutId="primary-nav"
                        transition={{
                          duration: 0.28,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    )}
                  </Link>
                ))}
              </nav>

              <div className="row actions">
                <div className="desktop-tools">
                  <button
                    type="button"
                    className={`plain a11y-pill${large ? " active" : ""}`}
                    aria-pressed={large}
                    onClick={() => applyPrefs(dark, !large, en)}
                    title={t("Bật hoặc tắt chữ lớn dễ đọc", "Toggle large text")}
                  >
                    <Type size={16} />
                    {t("Chữ lớn", "A+")}
                  </button>
                  <button
                    type="button"
                    className="plain"
                    onClick={() => applyPrefs(dark, large, !en)}
                    aria-label={t("VI — Đổi ngôn ngữ Việt / Anh", "EN — Switch language VI / EN")}
                  >
                    <Languages size={17} />
                    {en ? "EN" : "VI"}
                  </button>
                  <button
                    type="button"
                    className="plain"
                    aria-label={t("Đổi chế độ Sáng / Tối", "Toggle Light / Dark mode")}
                    onClick={() => applyPrefs(!dark, large, en)}
                  >
                    {dark ? <Sun size={18} /> : <Moon size={18} />}
                  </button>
                </div>

                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Menu"
                  className="mobile-menu"
                  onClick={() => setMobileMenu(true)}
                >
                  <Menu />
                </Button>
              </div>
            </div>

            {/* Clean Role / Session Bar:
                - Demo Mode: 1-tap switcher to preview 3 separate role workspaces.
                - Operational Logged-in Mode: NO switcher! Shows ONLY this user's locked role workspace. */}
            <div className="role-bar">
              <div className="wrap between role-bar-inner">
                {isAuthenticatedOperational && state.authUser ? (
                  <div className="row" style={{ gap: 10 }}>
                    <span className="role-locked-badge">
                      <Lock size={13} />
                      <span>
                        <b>{state.authUser.name}</b> · {roleDisplayName(effectiveRole)}
                      </span>
                    </span>
                    <small className="demo-badge">
                      {t(
                        "Tài khoản cá nhân chỉ hiển thị đúng chức năng của vai trò này",
                        "Workspace scoped exclusively to your signed-in role",
                      )}
                    </small>
                  </div>
                ) : (
                  <div
                    className="role-switcher"
                    role="group"
                    aria-label={t("Xem thử theo vai trò", "Preview by role")}
                  >
                    <span className="role-bar-label">
                      {t("Xem thử vai:", "Try role:")}
                    </span>
                    {portalRoles.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        aria-pressed={effectiveRole === r.id}
                        className={`role-pill${effectiveRole === r.id ? " active" : ""}`}
                        onClick={() => switchRole(r.id)}
                      >
                        {r.icon}
                        <span className="role-full">{r.label}</span>
                        <span className="role-short">{r.shortLabel}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="row role-meta">
                  {state.appMode === "demo" ? (
                    <>
                      <button
                        type="button"
                        className="plain a11y-pill"
                        onClick={() => {
                          setModalErr("");
                          setShowSessionModal(true);
                        }}
                        title={t(
                          "Chia sẻ mã phiên thử nghiệm giữa điện thoại và máy tính",
                          "Share demo session across devices",
                        )}
                      >
                        <QrCode size={14} />
                        {state.demoSessionCode
                          ? `${t("Phiên mẫu:", "Demo:")} ${state.demoSessionCode}`
                          : t("Phiên trải nghiệm", "Demo session")}
                      </button>
                      <button
                        type="button"
                        className="plain reset-demo-btn"
                        onClick={() => {
                          setModalErr("");
                          setShowLoginModal(true);
                        }}
                      >
                        <Lock size={13} />
                        {t("Đăng nhập vận hành", "Sign in")}
                      </button>
                      <button
                        type="button"
                        className="plain reset-demo-btn"
                        onClick={async () => {
                          await resetDemoSession();
                          setMessage(
                            t("Đã khôi phục dữ liệu mẫu của phiên hiện tại.", "Demo session reset."),
                          );
                        }}
                      >
                        <RotateCcw size={13} />
                        {t("Đặt lại mẫu", "Reset")}
                      </button>
                    </>
                  ) : (
                    <>
                      {state.authUser ? (
                        <button
                          type="button"
                          className="plain a11y-pill"
                          onClick={async () => {
                            await logoutOperational();
                            router.push("/");
                            setMessage(t("Đã đăng xuất tài khoản.", "Signed out."));
                          }}
                        >
                          <LogOut size={13} />
                          {t("Đăng xuất", "Sign out")}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="plain a11y-pill"
                          onClick={() => {
                            setModalErr("");
                            setShowLoginModal(true);
                          }}
                        >
                          <Lock size={13} />
                          {t("Đăng nhập", "Sign in")}
                        </button>
                      )}
                      <button
                        type="button"
                        className="plain reset-demo-btn"
                        onClick={async () => {
                          if (state.authUser) {
                            await logoutOperational();
                          }
                          await setAppMode("demo");
                          router.push("/");
                          setMessage(
                            t("Đã chuyển về Chế độ Trải nghiệm.", "Switched to Demo Mode."),
                          );
                        }}
                      >
                        {t("Chế độ Trải nghiệm", "Demo mode")}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </header>
        )}

        <main
          id="main-content"
          tabIndex={-1}
          className={path === "/" || isDemoStage ? "" : "work wrap"}
        >
          {children}
        </main>

        {!isDemoStage && (
          <footer className="no-print">
            <div className="wrap between">
              <div>
                <Logo />
                <p style={{ marginTop: 8 }}>
                  {t(
                    "DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai — Từ cánh đồng đến cánh bay.",
                    "DNTU SKYROOTS · Dong Nai Technology University — From Fields to Flight.",
                  )}
                </p>
              </div>

              <div className="row footer-links">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowTransparency(true)}
                >
                  <ShieldCheck size={16} />
                  {t("Minh bạch công nghệ & AI", "Tech & AI Transparency")}
                </Button>
                <Link prefetch={false} href="/sources" className="link">
                  {t("Nguồn dữ liệu & Khảo sát", "Sources & Survey")}
                </Link>
                <Link prefetch={false} href="/demo" className="link">
                  <Presentation size={15} />
                  {t("Trình diễn 90 giây", "90s Demo")}
                </Link>
              </div>
            </div>
          </footer>
        )}

        <AssistantWidget />

        {showTransparency && (
          <TransparencyModal close={() => setShowTransparency(false)} />
        )}

        {/* Multi-Device Isolated Demo Session Modal */}
        {showSessionModal && (
          <Modal
            title={t("Phiên trải nghiệm đa thiết bị (Dữ liệu mẫu)", "Multi-Device Demo Session")}
            close={() => setShowSessionModal(false)}
          >
            <p>
              {t(
                "Mỗi phiên thử nghiệm được cách ly riêng và tự hết hạn sau 4 giờ. Mở cùng mã phiên trên điện thoại và máy tính để thử nộp CV mẫu và mời phỏng vấn trực tiếp.",
                "Each demo session is isolated and expires after 4 hours. Share the code across phone & laptop to test live sync with sample data.",
              )}
            </p>
            <div className="callout">
              <div className="between" style={{ alignItems: "flex-start" }}>
                <div className="stack" style={{ gap: 6, flex: 1 }}>
                  <small>{t("Mã phiên hiện tại của bạn:", "Current session code:")}</small>
                  <strong style={{ fontSize: "1.5rem", letterSpacing: "0.14em" }}>
                    {state.demoSessionCode || "Đang tạo…"}
                  </strong>
                  {state.demoSessionCode && (
                    <>
                      <small>
                        {t("Quét mã QR hoặc mở đường dẫn trên thiết bị khác:", "Scan QR or open path on another device:")}{" "}
                        <code>/jobs?session={state.demoSessionCode}</code>
                      </small>
                      <small>
                        {t("Cổng Doanh nghiệp cùng phiên:", "Partner portal in same session:")}{" "}
                        <code>/partner?session={state.demoSessionCode}</code>
                      </small>
                      {state.demoSessionExpiresAt && (
                        <small>
                          {t("Hiệu lực tới:", "Expires at:")}{" "}
                          <b>
                            {new Date(state.demoSessionExpiresAt * 1000).toLocaleTimeString(
                              "vi-VN",
                              { hour: "2-digit", minute: "2-digit" },
                            )}
                          </b>{" "}
                          (chỉ dùng dữ liệu mẫu)
                        </small>
                      )}
                    </>
                  )}
                </div>
                {state.demoSessionCode && (
                  <QrCodeSvg
                    value={`${typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"}/jobs?session=${state.demoSessionCode}`}
                    size={132}
                    label={`Mã QR tham gia phiên mẫu ${state.demoSessionCode}`}
                  />
                )}
              </div>
              <div className="row" style={{ marginTop: 6 }}>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const code = await createNewDemoSession();
                    if (code) {
                      setMessage(t(`Đã tạo phiên mới: ${code}`, `Created session: ${code}`));
                    }
                  }}
                >
                  {t("Tạo mã phiên mới", "Create new code")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await resetDemoSession();
                    setMessage(t("Đã đặt lại dữ liệu mẫu của phiên này.", "Reset session data."));
                  }}
                >
                  <RotateCcw size={14} />
                  {t("Khôi phục dữ liệu mẫu", "Reset sample data")}
                </Button>
              </div>
            </div>

            <form className="stack" onSubmit={handleJoinSession}>
              <label>
                {t("Hoặc nhập mã phiên từ thiết bị khác để kết nối cùng phiên", "Or enter a session code from another device")}
                <input
                  type="text"
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                  placeholder="VD: TW4K8P"
                  maxLength={12}
                  required
                />
              </label>
              {modalErr && <div className="alert" role="alert">{modalErr}</div>}
              <Button type="submit">{t("Tham gia phiên", "Join session")}</Button>
            </form>
          </Modal>
        )}

        {/* Real Operational Mode Server-Side Login Modal */}
        {showLoginModal && (
          <Modal
            title={t("Đăng nhập Chế độ Vận hành (Xác thực máy chủ)", "Operational Mode Sign In")}
            close={() => setShowLoginModal(false)}
          >
            <p>
              {t(
                "Ở chế độ vận hành thực tế, quyền xem hồ sơ ứng viên, mời phỏng vấn hoặc đăng tuyển được kiểm tra trực tiếp trên máy chủ (không dùng nút chuyển vai giao diện).",
                "Operational mode enforces real server-side authentication and role authorization.",
              )}
            </p>
            <form className="stack" onSubmit={handleOperationalLogin}>
              <label>
                Email
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </label>
              <label>
                {t("Mật khẩu", "Password")}
                <input
                  type="password"
                  required
                  minLength={10}
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                />
              </label>
              {modalErr && <div className="alert" role="alert">{modalErr}</div>}
              <Button type="submit">{t("Đăng nhập vào Chế độ Vận hành", "Sign in")}</Button>
            </form>
            <div className="callout">
              <small style={{ fontWeight: 700 }}>
                {t("Tài khoản thử nghiệm cục bộ (mật khẩu AeroLink!2026):", "Local test accounts:")}
              </small>
              <div className="row" style={{ gap: 6 }}>
                {[
                  ["worker@aerolink.test", "Người dân"],
                  ["employer@aerolink.test", "Doanh nghiệp"],
                  ["school@aerolink.test", "Trường nghề"],
                  ["admin@aerolink.test", "Cơ quan quản lý"],
                ].map(([em, lbl]) => (
                  <Button
                    key={em}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setLoginEmail(em);
                      setLoginPass("AeroLink!2026");
                    }}
                  >
                    {lbl}
                  </Button>
                ))}
              </div>
            </div>
          </Modal>
        )}

        {mobileMenu && (
          <Modal
            title={t("Điều hướng & Hiển thị", "Navigation & Display")}
            close={() => setMobileMenu(false)}
          >
            <nav className="menu">
              {[
                ...navLinks,
                ...(!isAuthenticatedOperational
                  ? ([
                      ["/partner", t("Xem thử: Doanh nghiệp & Trường nghề", "Try: Partner Portal")],
                      ["/governance", t("Xem thử: Cơ quan quản lý", "Try: Governance Portal")],
                    ] as Array<[string, string]>)
                  : []),
                ["/sources", t("Nguồn dữ liệu & Khảo sát", "Sources & Survey")],
                ["/demo", t("Trình diễn 90 giây", "90s Demo")],
              ].map(([href, name]) => (
                <Link
                  prefetch={false}
                  key={href}
                  href={href}
                  onClick={() => setMobileMenu(false)}
                >
                  {name}
                  <ArrowRight />
                </Link>
              ))}
            </nav>

            <div className="row settings">
              <Button
                size="sm"
                variant="outline"
                aria-pressed={large}
                onClick={() => applyPrefs(dark, !large, en)}
              >
                <Type size={16} />
                {t("Chữ lớn", "Large text")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => applyPrefs(dark, large, !en)}
              >
                <Languages size={16} />
                {en ? "Tiếng Việt" : "English"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => applyPrefs(!dark, large, en)}
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
                {dark ? t("Sáng", "Light") : t("Tối", "Dark")}
              </Button>
            </div>
          </Modal>
        )}

        {message && (
          <div role="status" className="toast no-print">
            {message}
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label={t("Đóng thông báo", "Close notification")}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </MotionConfig>
    </AppContext.Provider>
  );
}
