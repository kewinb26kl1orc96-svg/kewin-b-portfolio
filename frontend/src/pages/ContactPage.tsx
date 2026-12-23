import { useState, type FormEvent } from "react";
import { Check, Copy, Github, Linkedin, Mail, Send } from "lucide-react";
import { PageTransition } from "../components/PageTransition";
import { SectionHeader } from "../components/SectionHeader";
import { usePortfolioBundle } from "../hooks/usePortfolio";
import { ApiError, portfolioApi } from "../services/api";

export function ContactPage() {
  const { data } = usePortfolioBundle();
  const profile = data?.profile;
  const email = profile?.email || "n27wkewin@gmail.com";

  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await portfolioApi.submitContact({
        sender_name: senderName,
        sender_email: senderEmail,
        subject,
        message,
        website,
      });
      setFeedback({ type: "success", text: res.message });
      setSenderName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Unable to send message right now.";
      setFeedback({ type: "error", text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeader
          eyebrow="Direct Channel"
          title="Get in Touch"
          subtitle="Reach out regarding embedded systems collaborations, student engineering projects, internships, or creative work."
        />

        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.25fr]">
          {/* Contact Channels */}
          <div className="space-y-5">
            <div className="hairline-border rounded-2xl bg-[#171C26]/85 p-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#D98245]">
                <Mail className="h-4 w-4" />
                Email Address
              </div>
              <p className="mt-3 break-all font-display text-lg font-medium text-[#ECEEF3]">
                {email}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D98245] px-4 py-2 text-xs font-semibold text-[#090B10] transition-opacity hover:opacity-90"
                >
                  Open Mail App
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#11151D] px-4 py-2 text-xs font-medium text-[#ECEEF3] hover:border-[#648FC5]"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#80B9C7]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy Email"}
                </button>
              </div>
            </div>

            <a
              href={profile?.linkedin_url || "https://www.linkedin.com/in/kewin-b-813879457"}
              target="_blank"
              rel="noopener noreferrer"
              className="hairline-border hairline-border-hover flex items-center justify-between rounded-2xl bg-[#11151D] p-5"
            >
              <div className="flex items-center gap-3">
                <Linkedin className="h-5 w-5 text-[#648FC5]" />
                <div>
                  <div className="text-sm font-semibold text-[#ECEEF3]">LinkedIn</div>
                  <div className="text-xs text-[#929BAA]">linkedin.com/in/kewin-b-813879457</div>
                </div>
              </div>
              <span className="font-mono text-xs text-[#648FC5]">Connect →</span>
            </a>

            <a
              href={profile?.github_url || "https://github.com/kewinb26kl1orc96-svg"}
              target="_blank"
              rel="noopener noreferrer"
              className="hairline-border hairline-border-hover flex items-center justify-between rounded-2xl bg-[#11151D] p-5"
            >
              <div className="flex items-center gap-3">
                <Github className="h-5 w-5 text-[#ECEEF3]" />
                <div>
                  <div className="text-sm font-semibold text-[#ECEEF3]">GitHub</div>
                  <div className="text-xs text-[#929BAA]">github.com/kewinb26kl1orc96-svg</div>
                </div>
              </div>
              <span className="font-mono text-xs text-[#D98245]">Repositories →</span>
            </a>
          </div>

          {/* Validated Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="hairline-border rounded-2xl bg-[#171C26]/90 p-7 space-y-5"
          >
            <h2 className="font-display text-xl font-semibold text-[#ECEEF3]">
              Send a Message
            </h2>

            {/* Honeypot anti-spam field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#929BAA]" htmlFor="sender_name">
                  Your Name
                </label>
                <input
                  id="sender_name"
                  required
                  minLength={2}
                  maxLength={120}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2.5 text-sm text-[#ECEEF3] focus:border-[#D98245] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#929BAA]" htmlFor="sender_email">
                  Email Address
                </label>
                <input
                  id="sender_email"
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2.5 text-sm text-[#ECEEF3] focus:border-[#D98245] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#929BAA]" htmlFor="subject">
                Subject
              </label>
              <input
                id="subject"
                required
                minLength={2}
                maxLength={200}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Embedded project inquiry"
                className="w-full rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2.5 text-sm text-[#ECEEF3] focus:border-[#D98245] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#929BAA]" htmlFor="message">
                Message
              </label>
              <textarea
                id="message"
                required
                rows={5}
                minLength={10}
                maxLength={5000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message..."
                className="w-full rounded-xl border border-white/[0.08] bg-[#11151D] px-3.5 py-2.5 text-sm text-[#ECEEF3] focus:border-[#D98245] focus:outline-none"
              />
            </div>

            {feedback && (
              <div
                className={`rounded-xl border px-4 py-3 text-sm ${
                  feedback.type === "success"
                    ? "border-[#80B9C7]/40 bg-[#80B9C7]/10 text-[#80B9C7]"
                    : "border-[#A94E55]/45 bg-[#A94E55]/15 text-[#ECEEF3]"
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D98245] to-[#C66F34] px-5 py-3 text-sm font-semibold text-[#090B10] transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}
