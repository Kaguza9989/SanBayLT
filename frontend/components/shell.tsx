"use client";
import { SurveyLink } from "./survey";
import { setPlan } from "@/lib/active-plan";
import { localDemo } from "@/lib/local-demo";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  Menu,
  Moon,
  Sun,
  X,
  Languages,
  UserRound,
  LogOut,
  Trash2,
  ArrowRight,
  Type,
} from "lucide-react";
import { Button } from "./ui/button";
import { AppContext, api, useApp, useData } from "@/lib/client";
import { Modal } from "./common";
import {
  personal,
  roles,
  type Role,
  type User,
  type Profile,
} from "@/lib/types";
import { motion, MotionConfig } from "framer-motion";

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
  const demo = usePathname() === "/demo";
  return (
    <SessionShell key={demo ? "demo" : "app"} demo={demo}>
      {children}
    </SessionShell>
  );
}
function SessionShell({
  demo,
  children,
}: {
  demo: boolean;
  children: React.ReactNode;
}) {
  const [en, lang] = useState(false),
    [dark, theme] = useState(false),
    [large, font] = useState(false);
  const [user, setUser] = useState<User | null>(null),
    [loading, load] = useState(true),
    [modal, open] = useState(""),
    [message, notice] = useState("");
  const path = usePathname(),
    router = useRouter();
  const t = (v: string, e: string) => (en ? e : v);
  const prefs = (d: boolean, l: boolean, e: boolean, save = true) => {
    document.documentElement.dataset.theme = d ? "dark" : "light";
    document.documentElement.dataset.size = l ? "large" : "regular";
    document.documentElement.lang = e ? "en" : "vi";
    theme(d);
    font(l);
    lang(e);
    if (save) {
      try {
        localStorage.setItem("aero-display", JSON.stringify([d, l, e]));
      } catch {
        /* Session-only display settings. */
      }
    }
  };
  useEffect(() => {
    const controller = new AbortController();
    const init = async () => {
      let a: unknown[] = [];
      try {
        const stored = JSON.parse(localStorage.getItem("aero-display") || "[]");
        if (Array.isArray(stored)) a = stored;
      } catch {}
      prefs(!!a[0], !!a[1], !!a[2], false);
      if (demo) {
        load(false);
        return;
      }
      try {
        const user = await api<User | null>("me", undefined, "GET", controller.signal);
        if (!controller.signal.aborted) setUser(user);
      } catch (e) {
        if (!controller.signal.aborted) notice((e as Error).message);
      } finally {
        if (!controller.signal.aborted) load(false);
      }
    };
    void init();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
      navigator.serviceWorker.register("/sw.js", { updateViaCache:"none" }).catch(() => {});
    return () => controller.abort();
  }, [demo]);
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => notice(""), 4800);
      return () => clearTimeout(id);
    }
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
  const [draft, keep] = useState<Profile>();
  const links = [
    ["/", t("Trang chủ", "Home")],
    ["/career", t("Khám phá nghề", "Careers")],
    ["/shiftway", t("Lộ trình chuyển nghề", "Career plan")],
    ["/simulation",t("Mô phỏng","Simulation")],
    ["/sources",t("Minh chứng","Evidence")],
  ];
  const sample = process.env.NEXT_PUBLIC_SAMPLE === "1";
  const more = [
    ["/jobs", t("Việc làm", "Jobs")],
    ["/courses", t("Khóa học", "Courses")],
    ["/map", t("Bản đồ việc làm", "Job map")],
    ["/shield", t("Kiểm tra tin tuyển dụng", "Job notice check")],
    ["/shiftway#income", t("Ca làm & thu nhập", "Shifts & pay")],
    ["/demo", t("Trình diễn 90 giây", "90-second demo")],
    ["/shiftway#policy", t("So sánh hỗ trợ", "Compare support")],
    ["/workspace", t("Cổng tổ chức", "Organizations")],
    ["/dashboard", t("Phân tích nhân lực", "Workforce insights")],
  ].filter(([url]) => !sample || !["/workspace", "/dashboard"].includes(url));
  const close = () => {
    open("");
    keep(undefined);
  };
  const settings = (
    <div className="row settings">
      <Button
        size="sm"
        variant="outline"
        aria-pressed={large}
        onClick={() => prefs(dark, !large, en)}
      >
        <Type />
        {t("Chữ lớn", "Large text")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => prefs(dark, large, !en)}
      >
        <Languages />
        {t("English", "Tiếng Việt")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => prefs(!dark, large, en)}
      >
        {dark ? <Sun /> : <Moon />}
        {dark ? t("Sáng", "Light") : t("Tối", "Dark")}
      </Button>
    </div>
  );
  const authButton = sample ? (
    <Button className="nav-demo" asChild><Link prefetch={false} href="/demo">
      <span>{t("Trải nghiệm 90 giây","90-second experience")}</span><span>{t("Demo 90s","90s demo")}</span>
    </Link></Button>
  ) : (
    <>
      <Button
        size="sm"
        variant="outline"
        className="desktop-tools"
        onClick={() => router.push("/demo")}
      >
        {t("Trải nghiệm 90 giây", "90-second experience")}
      </Button>
      <Button onClick={() => open(user ? "account" : "login")}>
        {user ? (
          <>
            <UserRound />
            {t("Tài khoản", "Account")}
          </>
        ) : (
          t("Đăng nhập", "Sign in")
        )}
      </Button>
    </>
  );
  const end = async (remove: boolean) => {
    try {
      if (
        remove &&
        !confirm(
          t(
            "Xóa vĩnh viễn tài khoản cùng dữ liệu cá nhân?",
            "Permanently delete account and personal data?",
          ),
        )
      )
        return;
      await api(
        remove ? "me" : "logout",
        undefined,
        remove ? "DELETE" : "POST",
      );
      setPlan(null);
      setUser(null);
      close();
      router.replace("/");
      notice(t("Đã kết thúc phiên", "Session ended"));
    } catch (e) {
      notice((e as Error).message);
    }
  };
  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        loading,
        t,
        en,
        login: (r, d) => {
          if (demo) return;
          if (sample) return notice("Tài khoản chỉ có ở bản cục bộ.");
          if (d) keep(d);
          open(r ? "register" : "login");
        },
        notice,
      }}
    >
      <MotionConfig reducedMotion="user">
        <a className="skip-link" href="#main-content">
          {t("Bỏ qua điều hướng", "Skip navigation")}
        </a>
        {path != "/demo" && (
          <header className="site">
            <div className="wrap between">
              <Logo />
              <nav className="wide-nav" aria-label={t("Điều hướng chính","Main navigation")}>
                {links.map(([href, name]) => (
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
                          duration: 0.32,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    )}
                  </Link>
                ))}
                <button onClick={() => open("more")}>
                  {t("Thêm", "More")}
                  <ChevronDown size={15} />
                </button>
              </nav>
              <div className="row actions">
                <div className="desktop-tools">
                  <button
                    className="plain"
                    onClick={() => open("settings")}
                    aria-label={t(
                      "VI – Ngôn ngữ và hiển thị",
                      "EN – Language and display",
                    )}
                  >
                    <Languages size={19} />
                    {en ? "EN" : "VI"}
                    <ChevronDown size={14} />
                  </button>
                  <button
                    className="plain"
                    aria-label={t("Đổi giao diện", "Toggle theme")}
                    onClick={() => prefs(!dark, large, en)}
                  >
                    {dark ? <Sun size={20} /> : <Moon size={20} />}
                  </button>
                </div>
                {authButton}
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Menu"
                  className="mobile-menu"
                  onClick={() => open("more")}
                >
                  <Menu />
                </Button>
              </div>
            </div>
          </header>
        )}
        <main
          id="main-content"
          tabIndex={-1}
          className={
            path === "/" ? "" : path === "/demo" ? "demo" : "work wrap"
          }
        >
          {sample && !demo && path !== "/" && path !== "/sources" && (
            <p className="privacy-note no-print">{t("Dữ liệu mô phỏng. Chỉ nhập ví dụ giả định, không nhập thông tin cá nhân. Nội dung được gửi đến máy chủ để tính.","Simulation. Only use fictional data. Your input is sent to the server for processing.")}</p>
          )}
          {children}
        </main>
        {path != "/demo" && (
          <footer>
            <div className="wrap between">
              <Logo />
              <p>
                {t(
                  "DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai",
                  "DNTU SKYROOTS · Illustrative data only. Vietnamese source records.",
                )}
              </p>
              <SurveyLink compact />
              <Link prefetch={false} href="/sources">
                {t("Nguồn dữ liệu", "Data sources")}
              </Link>
              <Link prefetch={false} href="/demo">
                {t("Chế độ trình diễn", "Presentation")} ↗
              </Link>
            </div>
          </footer>
        )}
        {modal === "settings" && (
          <Modal title={t("Hiển thị", "Display")} close={close}>
            {settings}
          </Modal>
        )}
        {modal === "more" && (
          <Modal title={t("Khám phá", "Explore")} close={close}>
            <nav className="menu">
              {[...links, ...more].map(([href, name]) => (
                <Link prefetch={false} key={href} href={href} onClick={close}>
                  {name}
                  <ArrowRight />
                </Link>
              ))}
            </nav>
            {settings}
          </Modal>
        )}
        {modal === "account" && user && (
          <Modal title={user.name} close={close}>
            <p>
              {user.email} · {t(roles[user.role][0], roles[user.role][1])}
            </p>
            <Button asChild>
              <Link
                prefetch={false}
                href={personal(user.role) ? "/career" : "/workspace"}
                onClick={close}
              >
                {t("Không gian của tôi", "My workspace")} <ArrowRight />
              </Link>
            </Button>
            {settings}
            <Button variant="outline" onClick={() => end(false)}>
              <LogOut />
              {t("Đăng xuất", "Sign out")}
            </Button>
            <Button
              variant="ghost"
              className="danger"
              onClick={() => end(true)}
            >
              <Trash2 />
              {t("Xóa dữ liệu cá nhân", "Delete personal data")}
            </Button>
          </Modal>
        )}
        {!sample && (modal === "login" || modal === "register") && (
          <Auth draft={draft} register={modal === "register"} close={close} />
        )}
        {message && (
          <div role="status" className="toast">
            {message}
            <button onClick={() => notice("")} aria-label={t("Đóng", "Close")}>
              <X />
            </button>
          </div>
        )}
      </MotionConfig>
    </AppContext.Provider>
  );
}
function Auth({
  register,
  close,
  draft,
}: {
  register: boolean;
  close: () => void;
  draft?: Profile;
}) {
  const { t, setUser, login, notice } = useApp(),
    router = useRouter();
  const options = useData<{ sample_accounts: boolean }>(
    register ? "" : "session-options",
  );
  const [busy, set] = useState(false),
    [error, err] = useState("");
  async function submit(data: Record<string, unknown>) {
    set(true);
    err("");
    try {
      let u = await api<User>(register ? "register" : "login", data);
      if (
        draft &&
        personal(u.role) &&
        confirm(
          t(
            "Lưu thông tin vừa nhập thay cho hồ sơ hiện có của ",
            "Replace the saved profile with your draft for ",
          ) +
            u.name +
            "?",
        )
      ) {
        try {
          u = await api<User>("profile", draft, "PUT");
          notice(t("Đã lưu hồ sơ và tiến độ.", "Profile and progress saved."));
        } catch (e) {
          notice((e as Error).message);
        }
      }
      setPlan(null);
      setUser(u);
      close();
      router.push(
        personal(u.role)
          ? "/career"
          : u.role === "admin"
            ? "/dashboard"
            : "/workspace",
      );
    } catch (e) {
      err((e as Error).message);
    } finally {
      set(false);
    }
  }
  return (
    <Modal
      title={
        register
          ? t("Tạo tài khoản", "Create an account")
          : t("Đăng nhập", "Sign in")
      }
      close={close}
    >
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        {register && (
          <>
            <label>
              {t("Tên cá nhân hoặc tổ chức", "Name or organization")}
              <input name="name" maxLength={120} required />
            </label>
            <label>
              {t("Vai trò", "Role")}
              <select name="role">
                {(Object.keys(roles) as Role[])
                  .filter((k) => k !== "admin")
                  .map((k) => (
                    <option key={k} value={k}>
                      {t(roles[k][0], roles[k][1])}
                    </option>
                  ))}
              </select>
            </label>
          </>
        )}
        <label>
          Email
          <input type="email" required name="email" autoComplete="email" />
        </label>
        <label>
          {t(
            "Mật khẩu · ít nhất 10 ký tự",
            "Password · at least 10 characters",
          )}
          <input
            type="password"
            required
            name="password"
            autoComplete={register ? "new-password" : "current-password"}
            minLength={10}
            maxLength={128}
          />
        </label>
        {error && (
          <div className="alert" role="alert">
            {error}
          </div>
        )}
        <Button disabled={busy}>
          {register ? t("Đăng ký", "Register") : t("Đăng nhập", "Sign in")}
        </Button>
      </form>
      <button className="link" onClick={() => login(!register)}>
        {register
          ? t("Đã có tài khoản? Đăng nhập", "Already registered? Sign in")
          : t("Chưa có tài khoản? Đăng ký", "New here? Register")}
      </button>
      {!register && options.data?.sample_accounts && (
        <>
          <h3>{t("Dùng thử theo vai trò", "Try a demo account")}</h3>
          <small>
            {t(
              "Tài khoản dùng chung tại máy. Chỉ nhập dữ liệu giả lập.",
              "Shared local accounts. Use fictional data only.",
            )}
          </small>
          <div className="row">
            {(Object.keys(roles) as Role[]).map((k) => (
              <Button
                disabled={busy}
                size="sm"
                variant="outline"
                key={k}
                onClick={() => submit(localDemo(k))}
              >
                {t(roles[k][0], roles[k][1])}
              </Button>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}
