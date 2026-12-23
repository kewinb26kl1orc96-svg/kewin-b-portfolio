import { useState, type FormEvent } from "react";
import { Lock, LogIn } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { PageTransition } from "../components/PageTransition";
import { ApiError, portfolioApi, setStoredToken } from "../services/api";
import { useQueryClient } from "@tanstack/react-query";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const destination =
    (location.state as { from?: string } | null)?.from || "/admin";

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await portfolioApi.login(username.trim(), password);
      setStoredToken(res.access_token);
      await qc.invalidateQueries({ queryKey: ["admin-me"] });
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-14">
        <form
          onSubmit={handleLogin}
          className="hairline-border w-full rounded-2xl bg-[#171C26]/95 p-8 shadow-ambient"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D98245]/35 bg-[#D98245]/10 text-[#D98245]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold text-[#ECEEF3]">
                Admin Access
              </h1>
              <p className="text-xs text-[#929BAA]">
                Authenticated portfolio CMS login
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block text-xs font-medium text-[#929BAA]"
              >
                Username
              </label>
              <input
                id="admin-username"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2.5 text-sm text-[#ECEEF3] focus:border-[#D98245] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-medium text-[#929BAA]"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2.5 text-sm text-[#ECEEF3] focus:border-[#D98245] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-[#A94E55]/45 bg-[#A94E55]/15 px-3.5 py-2.5 text-xs text-[#ECEEF3]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D98245] to-[#C66F34] px-4 py-2.5 text-sm font-semibold text-[#090B10] transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In to Dashboard"}
          </button>
        </form>
      </div>
    </PageTransition>
  );
}
