import { ReactNode, useState } from 'react';
import {
  ArrowRight,
  Heart,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSiteContent } from '../context/SiteContentContext';
import { NAV_ITEMS } from '../data/siteData';
import { PageRoute } from '../types';

interface HeaderProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenQuote: (subject?: string) => void;
}

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  const { content } = useSiteContent();
  const words = (content.brand.name || 'Al Harm Printers').trim().split(/\s+/);
  const lastWord = words.length > 1 ? words.pop() : '';
  const firstLine = words.join(' ');
  return (
    <span className="flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        className="w-9 h-9 shrink-0"
        aria-hidden="true"
      >
        <g transform="translate(20,20) rotate(45)">
          <polygon points="0,0 -13,-13 0,-13" fill="#2563eb" />
          <polygon points="0,0 0,-13 13,-13" fill="#1e3a8a" />
          <polygon points="0,0 13,-13 13,0" fill="#ec4899" />
          <polygon points="0,0 13,0 13,13" fill="#f97316" />
          <polygon points="0,0 13,13 0,13" fill="#facc15" />
          <polygon points="0,0 0,13 -13,13" fill="#0284c7" />
          <polygon points="0,0 -13,13 -13,0" fill="#0ea5e9" />
          <polygon points="0,0 -13,0 -13,-13" fill="#60a5fa" />
          <polygon points="0,-13 3,0 0,13 -3,0" fill="#ffffff" opacity="0.22" />
          <polygon points="-13,0 0,-3 13,0 0,3" fill="#ffffff" opacity="0.22" />
        </g>
      </svg>
      <span
        className={`font-display font-extrabold leading-[1.02] tracking-tight text-[17px] text-left whitespace-nowrap ${
          dark ? 'text-white' : 'text-[#0a2351]'
        }`}
      >
        {firstLine}
        {lastWord && (
          <>
            <br />
            {lastWord}
          </>
        )}
      </span>
    </span>
  );
}

export function Header({ activePage, onNavigate, onOpenQuote }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount, openCart } = useCart();

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e5bd8] rounded-md shrink-0"
          aria-label="Al Harm Printers Home"
        >
          <BrandLogo />
        </button>

        <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 relative py-1 ${
                  isActive
                    ? 'text-[#0e5bd8]'
                    : 'text-[#1e293b] hover:text-[#0e5bd8]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#0e5bd8]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping cart (${itemCount} items)`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 hover:border-[#0e5bd8] text-[#0a2351] hover:text-[#0e5bd8] cursor-pointer transition-colors shrink-0"
          >
            <ShoppingBag className="w-4.5 h-4.5" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0e5bd8] text-white text-[10.5px] font-bold flex items-center justify-center tabular-nums leading-none">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onOpenQuote()}
            className="hidden sm:inline-flex items-center justify-center bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14px] px-5 py-2.5 rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 shadow-sm"
          >
            Get Quote
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-[#0a2351] hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-4 py-4 shadow-lg">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`text-left px-3 py-2.5 rounded-lg text-[15px] font-semibold cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#eef5ff] text-[#0e5bd8]'
                      : 'text-[#1e293b] hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenQuote();
              }}
              className="mt-2 w-full bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14px] px-5 py-3 rounded-full cursor-pointer transition-colors"
            >
              Get Quote
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

interface PageBannerProps {
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  children?: ReactNode;
}

export function PageBanner({ title, subtitle, image, imageAlt }: PageBannerProps) {
  return (
    <section className="relative overflow-hidden bg-[#06285c] text-white">
      {/* Curved background decorative waves */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 65% 110% at 15% 20%, #0d4ba8 0%, #06285c 62%, #051e45 100%)',
        }}
      />
      <svg
        className="hidden md:block absolute left-0 top-0 h-full w-[58%] pointer-events-none opacity-25"
        viewBox="0 0 600 220"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0,0 L490,0 C410,90 360,150 280,220 L0,220 Z" fill="#1e73e8" />
        <path d="M0,145 C140,120 260,175 400,220 L0,220 Z" fill="#3b82f6" opacity="0.45" />
      </svg>

      {/* Right banner photo seamlessly blended */}
      <div className="absolute inset-y-0 right-0 w-full md:w-[54%] pointer-events-none">
        <img
          src={image}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center banner-photo-mask opacity-35 md:opacity-95"
        />
      </div>

      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20">
        <div className="max-w-xl">
          <h1 className="font-display font-bold text-[34px] sm:text-[42px] md:text-[46px] leading-tight tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-2.5 text-[15px] sm:text-[17px] text-blue-100 font-medium">
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}

interface CtaBandProps {
  onNavigate: (page: PageRoute) => void;
}

export function CtaBand({ onNavigate }: CtaBandProps) {
  return (
    <section
      className="text-white"
      style={{
        background: 'linear-gradient(90deg, #0b5ed7 0%, #1572e8 50%, #0d53c2 100%)',
      }}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div>
          <h2 className="font-display font-bold text-[24px] sm:text-[30px] leading-tight tracking-tight">
            Let&apos;s Bring Your Ideas to Life!
          </h2>
          <p className="mt-1 text-[14px] sm:text-[15px] text-blue-100">
            Contact us today for the best printing solutions
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-[#0a4ab3] font-semibold text-[14px] px-6 py-3 rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 shadow-sm"
        >
          Contact Us
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

interface FooterProps {
  onNavigate: (page: PageRoute, serviceId?: string) => void;
  onOpenAdmin?: () => void;
}

export function Footer({ onNavigate, onOpenAdmin }: FooterProps) {
  const { content } = useSiteContent();
  const brand = content.brand;
  const footerServices = content.services.filter((s) => s.showOnHome !== false);

  const quickLinks: { label: string; page: PageRoute }[] = [
    { label: 'Home', page: 'home' },
    { label: 'Services', page: 'services' },
    { label: 'Products', page: 'products' },
    { label: 'Custom Printing', page: 'custom-printing' },
    { label: 'Gallery', page: 'portfolio' },
    { label: 'Blog', page: 'blog' },
    { label: 'About Us', page: 'about' },
    { label: 'Reviews', page: 'reviews' },
    { label: 'Contact', page: 'contact' },
  ];

  return (
    <footer className="bg-[#06183a] text-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
        {/* Brand column */}
        <div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="cursor-pointer focus:outline-none"
            aria-label={`${brand.name} Home`}
          >
            <BrandLogo dark />
          </button>
          <p className="mt-3 text-[13.5px] leading-relaxed text-slate-300 max-w-[230px]">
            {brand.tagline}
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-display font-bold text-[15px] text-white mb-3.5">
            Quick Links
          </h3>
          <ul className="space-y-2">
            {quickLinks.map((link) => (
              <li key={link.label}>
                <button
                  type="button"
                  onClick={() => onNavigate(link.page)}
                  className="text-[13.5px] text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span className="text-blue-400">•</span>
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Our Services */}
        <div>
          <h3 className="font-display font-bold text-[15px] text-white mb-3.5">
            Our Services
          </h3>
          <ul className="space-y-2">
            {footerServices.map((srv) => (
              <li key={srv.id}>
                <button
                  type="button"
                  onClick={() => onNavigate('services', srv.id)}
                  className="text-[13.5px] text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span className="text-blue-400">•</span>
                  {srv.title}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h3 className="font-display font-bold text-[15px] text-white mb-3.5">
            Contact Info
          </h3>
          <ul className="space-y-3 text-[13.5px] text-slate-300">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>{brand.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-blue-400 shrink-0" />
              <a
                href={brand.phoneHref}
                className="hover:text-white transition-colors tabular-nums"
              >
                {brand.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-blue-400 shrink-0" />
              <a
                href={brand.emailHref}
                className="hover:text-white transition-colors break-all"
              >
                {brand.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12.5px] text-slate-300">
          <p>{brand.copyright}</p>
          <p className="inline-flex items-center gap-1.5">
            Designed with{' '}
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Admin Login"
              title="Admin Login"
              className="inline-flex items-center justify-center p-1.5 -m-1 rounded-full cursor-pointer transition-transform duration-150 hover:scale-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            </button>{' '}
            in Pakistan
          </p>
        </div>
      </div>
    </footer>
  );
}
