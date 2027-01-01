export const metadata = { title: "Reset access | Client Portal" };

export default function Forgot() {
  return (
    <main className="pt-main">
      <div className="pt-login">
        <h1>Reset access</h1>
        <p className="pt-muted" style={{ marginTop: 12 }}>
          Access is by invitation only. Please contact your Japan Trading representative to
          reset your password or recover your Login ID.
        </p>
        <p style={{ marginTop: 18 }}>
          <a className="pt-btn" href="/portal/login">← Back to sign in</a>
        </p>
      </div>
    </main>
  );
}
