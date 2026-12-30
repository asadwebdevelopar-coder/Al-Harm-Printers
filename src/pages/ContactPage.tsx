import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { LocationMap } from '../components/LocationMap';
import { PageBanner } from '../components/Layout';
import { SocialIcons } from '../components/SocialIcons';
import { useSiteContent } from '../context/SiteContentContext';

export function ContactPage() {
  const { content } = useSiteContent();
  const brand = content.brand;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    try {
      const existing = JSON.parse(localStorage.getItem('alharm_messages') || '[]');
      existing.unshift({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('alharm_messages', JSON.stringify(existing.slice(0, 20)));
    } catch {
      // ignore storage errors
    }
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="bg-white">
      <PageBanner
        title="Contact Us"
        subtitle="We'd Love to Hear From You"
        image={content.hero.aboutImage}
        imageAlt={`${brand.name} printing facility in Faisalabad`}
      />

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Get In Touch */}
          <div className="lg:col-span-5">
            <h2 className="font-display font-bold text-[28px] sm:text-[32px] text-[#0a2351] tracking-tight">
              Get In Touch
            </h2>

            <div className="mt-6 space-y-5">
              <a
                href={brand.phoneHref}
                className="flex items-center gap-4 group"
              >
                <span className="w-11 h-11 rounded-full bg-[#0a2351] text-white flex items-center justify-center shrink-0 group-hover:bg-[#0e5bd8] transition-colors">
                  <Phone className="w-5 h-5" />
                </span>
                <span className="text-[16px] font-semibold text-[#0f172a] group-hover:text-[#0e5bd8] transition-colors tabular-nums">
                  {brand.phone}
                </span>
              </a>

              <a
                href={brand.emailHref}
                className="flex items-center gap-4 group"
              >
                <span className="w-11 h-11 rounded-full bg-[#0a2351] text-white flex items-center justify-center shrink-0 group-hover:bg-[#0e5bd8] transition-colors">
                  <Mail className="w-5 h-5" />
                </span>
                <span className="text-[16px] font-semibold text-[#0f172a] group-hover:text-[#0e5bd8] transition-colors break-all">
                  {brand.email}
                </span>
              </a>

              <div className="flex items-start gap-4">
                <span className="w-11 h-11 rounded-full bg-[#0a2351] text-white flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <span className="text-[15.5px] font-medium text-[#1e293b] leading-snug pt-1">
                  {brand.address}
                </span>
              </div>
            </div>

            <div className="mt-7">
              <SocialIcons variant="contact" />
            </div>
          </div>

          {/* Send Message Form */}
          <div className="lg:col-span-7">
            <h2 className="font-display font-bold text-[28px] sm:text-[32px] text-[#0a2351] tracking-tight">
              Send Message
            </h2>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <p className="text-[13.5px] font-medium text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2.5">
                  {error}
                </p>
              )}

              {sent && (
                <div className="flex items-center gap-2.5 text-[14px] font-medium text-[#064e3b] bg-[#ecfdf5] border border-[#a7f3d0] rounded-lg px-4 py-3">
                  <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
                  <span>Thank you! Your message has been sent to Al Harm Printers.</span>
                </div>
              )}

              <div>
                <label htmlFor="c-name" className="sr-only">
                  Your Name
                </label>
                <input
                  id="c-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                />
              </div>

              <div>
                <label htmlFor="c-email" className="sr-only">
                  Your Email
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email"
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
                />
              </div>

              <div>
                <label htmlFor="c-message" className="sr-only">
                  Your Message
                </label>
                <textarea
                  id="c-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Your Message"
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[15px] py-3.5 rounded-lg cursor-pointer transition-colors duration-150 shadow-sm"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Map */}
        <div className="mt-10">
          <LocationMap />
        </div>
      </section>
    </div>
  );
}
