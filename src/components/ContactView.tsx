import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_CONTACT } from '../data/products';

export function ContactView() {
  const { buildWhatsAppUrl } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [customerLocation, setCustomerLocation] = useState('');
  const [topic, setTopic] = useState('Bespoke Custom Fit');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    `Hello ${BRAND_CONTACT.handlerName} (${BRAND_CONTACT.whatsappProfileName}), my name is ${
      name || 'a prospective client'
    }${customerLocation ? ` in ${customerLocation}` : ''}. Inquiry topic: ${topic}. ${message}`
  );

  return (
    <section className="py-14 sm:py-20 bg-[#F7F9FC] min-h-[75vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#96721F]">
            Contact &amp; Bespoke Consultation
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#0B1733] text-balance">
            Speak Directly with Handler {BRAND_CONTACT.handlerName}.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
            Reach out for bespoke foot sizing guidance, sample previews ({BRAND_CONTACT.instagramMention}),
            or ready-made availability.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Verified Business Details Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 sm:p-8 rounded-lg bg-[#0B1D47] text-white space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  {BRAND_CONTACT.brandName} ({BRAND_CONTACT.slogan})
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  WhatsApp Business: {BRAND_CONTACT.whatsappProfileName} · Handler{' '}
                  {BRAND_CONTACT.handlerName}
                </p>
              </div>

              <div className="space-y-4 text-sm text-slate-200">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#D8B458] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-white">Business Location</p>
                    <p className="text-slate-300 mt-0.5">{BRAND_CONTACT.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#D8B458] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-white">WhatsApp Number</p>
                    <a
                      href={BRAND_CONTACT.whatsappBaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-300 hover:text-[#D8B458] mt-0.5 inline-block tabular-nums"
                    >
                      {BRAND_CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#D8B458] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-white">Email</p>
                    <a
                      href={`mailto:${BRAND_CONTACT.email}`}
                      className="text-slate-300 hover:text-[#D8B458] mt-0.5 inline-block"
                    >
                      {BRAND_CONTACT.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 space-y-1.5 text-xs">
                <p className="text-[#D8B458] font-medium">{BRAND_CONTACT.hours}</p>
                <p className="text-slate-300">Facebook Page: {BRAND_CONTACT.facebookPageName}</p>
                <p className="text-slate-300">Instagram: {BRAND_CONTACT.instagramMention}</p>
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-lg bg-white border border-slate-200">
            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="h-10 w-10 text-[#102E70] mx-auto" aria-hidden="true" />
                <h2 className="font-display text-2xl font-semibold text-[#0B1733]">
                  Inquiry Ready
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Thank you, {name}. Send your message directly to Handler{' '}
                  {BRAND_CONTACT.handlerName} on WhatsApp for the fastest response.
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#102E70] text-white text-sm font-medium"
                  >
                    <MessageCircle className="h-4 w-4 text-[#D8B458]" aria-hidden="true" />
                    <span>Continue on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="px-5 py-2.5 rounded-md border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer"
                  >
                    Send Another Note
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#0B1733]">
                  Send an Atelier Inquiry
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-name" className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#102E70]"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="block text-xs font-medium text-slate-700 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#102E70]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-loc" className="block text-xs font-medium text-slate-700 mb-1">
                      Your Location (Optional)
                    </label>
                    <input
                      id="c-loc"
                      type="text"
                      value={customerLocation}
                      onChange={(e) => setCustomerLocation(e.target.value)}
                      placeholder="City / State"
                      className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#102E70]"
                    />
                  </div>

                  <div>
                    <label htmlFor="c-topic" className="block text-xs font-medium text-slate-700 mb-1">
                      Inquiry Topic
                    </label>
                    <select
                      id="c-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#102E70]"
                    >
                      <option value="Bespoke Custom Fit">Bespoke Custom Fit</option>
                      <option value="Ready-Made Sizing">Ready-Made Sizing</option>
                      <option value="Special Offers">Special Offers</option>
                      <option value="Delivery Inquiry">Delivery Inquiry</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="c-msg" className="block text-xs font-medium text-slate-700 mb-1">
                    Message *
                  </label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us the style, EU size, or bespoke fit details you are looking for..."
                    className="w-full p-3 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#102E70]"
                  />
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="px-6 py-3 min-h-[44px] rounded-md bg-[#102E70] hover:bg-[#173D91] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Prepare Inquiry
                  </button>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-md border border-[#102E70] text-[#102E70] hover:bg-[#F5F7FC] text-sm font-medium transition-colors"
                  >
                    <MessageCircle className="h-4 w-4 text-[#96721F]" aria-hidden="true" />
                    <span>Message on WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
