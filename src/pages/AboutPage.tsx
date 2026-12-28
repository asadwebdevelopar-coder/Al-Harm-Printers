import { Binoculars, CheckCircle2, Rocket } from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { ABOUT_HIGHLIGHTS, IMAGES } from '../data/siteData';

export function AboutPage() {
  return (
    <div className="bg-white">
      <PageBanner
        title="About Al Harm Printers"
        subtitle="Quality. Creativity. Commitment."
        image={IMAGES.printingPressShop}
        imageAlt="Modern offset printing press machine"
      />

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* About Our Company Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <h2 className="font-display font-bold text-[30px] sm:text-[34px] text-[#0a2351] tracking-tight">
              About Our Company
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-slate-700">
              Al Harm Printers is a leading printing service provider in Faisalabad, known for
              high-quality prints, innovative designs and customer satisfaction. We are committed
              to delivering the best printing solutions for your business and personal needs.
            </p>

            <ul className="mt-6 space-y-3">
              {ABOUT_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-[15.5px] font-semibold text-[#0a2351]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#0e5bd8] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200/80 bg-slate-100">
              <img
                src={IMAGES.printingPressShop}
                alt="Al Harm Printers modern printing facility in Faisalabad"
                referrerPolicy="no-referrer"
                className="w-full h-[300px] sm:h-[360px] object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Mission & Vision Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#f3f7fe] border border-blue-100 rounded-2xl p-8 text-center flex flex-col items-center">
            <span className="w-14 h-14 rounded-2xl bg-white shadow-sm text-[#0e5bd8] flex items-center justify-center">
              <Rocket className="w-7 h-7" strokeWidth={2} />
            </span>
            <h3 className="mt-4 font-display font-bold text-[22px] text-[#0a2351]">
              Our Mission
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-600 max-w-sm">
              To provide the best printing services with quality and trust.
            </p>
          </div>

          <div className="bg-[#f3f7fe] border border-blue-100 rounded-2xl p-8 text-center flex flex-col items-center">
            <span className="w-14 h-14 rounded-2xl bg-white shadow-sm text-[#0e5bd8] flex items-center justify-center">
              <Binoculars className="w-7 h-7" strokeWidth={2} />
            </span>
            <h3 className="mt-4 font-display font-bold text-[22px] text-[#0a2351]">
              Our Vision
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-600 max-w-sm">
              To be the most trusted printing brand in Pakistan.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
