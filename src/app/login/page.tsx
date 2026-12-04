import { LoginForm } from "@/features/auth/login-form";
import { safeRedirectPath } from "@/lib/redirect";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string; redirect?: string }>;
}) {
  const { denied, redirect } = await searchParams;

  return (
    <main className="admin-login">
      <section className="admin-login-story" aria-label="Bit-O 통합 운영 콘솔">
        <div className="admin-brand"><span className="admin-brand-mark">b°</span><span>bit-o<small>ADMIN WORKSPACE</small></span></div>
        <div><h2>서비스의 오늘을 한눈에.<br />중요한 일에 더 가까이.</h2><p>헬쑤 · 메모 moa · 아이큐 · 위스키<br />네 가지 서비스를 하나의 워크스페이스에서 관리하세요.</p></div>
        <footer>Bit-O · A little more connected.</footer>
      </section>
      <section className="admin-login-form"><div>
        <header><div className="admin-eyebrow">WELCOME TO YOUR WORKSPACE</div><h1>다시 만나 반가워요.</h1><p>관리자 계정으로 로그인하고<br />오늘의 서비스 운영을 시작하세요.</p></header>
        <LoginForm denied={denied === "1"} redirectTo={safeRedirectPath(redirect)} />
        <p className="admin-login-note">접근 권한이 부여된 관리자 계정으로 이용할 수 있습니다.</p>
      </div></section>
    </main>
  );
}
