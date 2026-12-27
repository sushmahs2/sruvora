import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Phone, Mail, MapPin, Clock, Send, AlertCircle, CheckCircle2, MessageSquare } from 'lucide-react'

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.1, ease: 'easeOut' },
  }),
}

// Paste the Google Apps Script "Web app" URL here (ends in /exec).
// While it is still the placeholder, the form falls back to the old email-client (mailto) flow.
const ENQUIRY_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyK66PR1Z6bkrR_vaboD2aNsxNEP12NKeAxfjXG_EvAUj2628jFj-87CG51j0CfuSGY/exec'
const endpointReady = ENQUIRY_ENDPOINT.startsWith('https://script.google.com/')

type FormState = 'idle' | 'sending' | 'sent' | 'error' | 'mailto'

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', service: '', message: '', website: '', // "website" is a hidden spam trap
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formState, setFormState] = useState<FormState>('idle')

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Full name is required.'
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'A valid email address is required.'
    if (!form.phone.trim() || form.phone.trim().length < 8) e.phone = 'Valid contact number is required.'
    if (!form.message.trim()) e.message = 'Please provide brief details of your project.'
    return e
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formState === 'sending') return
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    // Fallback until the Google Sheets endpoint is configured: open the visitor's email client.
    if (!endpointReady) {
      const subject = encodeURIComponent(`Project Enquiry: ${form.service || 'General'} - ${form.name}`)
      const body = encodeURIComponent(
        `Name: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email}\nService: ${form.service}\n\nProject Scope & Message:\n${form.message}`
      )
      window.location.href = `mailto:info@sruvora.com?subject=${subject}&body=${body}`
      setFormState('mailto')
      return
    }

    setFormState('sending')
    try {
      const res = await fetch(ENQUIRY_ENDPOINT, {
        method: 'POST',
        // URLSearchParams => application/x-www-form-urlencoded, a "simple" request (no CORS preflight)
        body: new URLSearchParams({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          service: form.service,
          message: form.message.trim(),
          website: form.website, // honeypot: stays empty for real visitors
        }),
      })
      const data = await res.json()
      if (data.result !== 'success') throw new Error(data.error || 'failed')
      setFormState('sent')
    } catch {
      setFormState('error')
    }
  }

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', service: '', message: '', website: '' })
    setErrors({})
    setFormState('idle')
  }

  const inputClass =
    'w-full rounded-xl bg-white border border-line/30 text-ink placeholder-ink-mute/60 px-4 py-3.5 text-sm font-body focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors'

  return (
    <div className="bg-page text-ink-soft overflow-hidden">
      {/* ——— CONTACT HERO ——— */}
      <section className="relative pt-36 pb-20 px-6 bg-forest-700 on-dark rounded-b-[2.5rem]">
        <div className="max-w-7xl mx-auto">
          <motion.div initial="hidden" animate="visible" custom={0} variants={fadeUp}>
            <div className="section-label mb-3">
              <span className="w-6 h-[1.5px] bg-accent inline-block" />
              Direct Communication Channel
            </div>
          </motion.div>
          <motion.h1
            initial="hidden"
            animate="visible"
            custom={1}
            variants={fadeUp}
            className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-ink mb-6 max-w-4xl leading-[1.1]"
          >
            Let's Discuss Your{' '}
            <span className="text-accent">Next Built Environment.</span>
          </motion.h1>
          <div className="accent-line mb-6" />
          <motion.p
            initial="hidden"
            animate="visible"
            custom={2}
            variants={fadeUp}
            className="section-subtitle max-w-2xl text-ink-soft"
          >
            Connect directly with Sruvora Infratech’s civil and landscape management team for project scoping, site feasibility audits or itemized BOQ estimations.
          </motion.p>
        </div>
      </section>

      {/* ——— MAIN CONTACT & FORM SECTION ——— */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-14">
          {/* Company Coordinates */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="lg:col-span-5 space-y-8"
          >
            <div>
              <div className="section-label mb-3">
                <span className="w-6 h-[1.5px] bg-accent inline-block" />
                Office Coordinates
              </div>
              <h2 className="font-heading text-ink text-3xl font-bold mb-6">
                Bangalore Headquarters
              </h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4 p-5 card border-l-2 border-l-accent">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0 text-accent mt-1">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <div className="text-accent text-xs tracking-wider uppercase font-semibold mb-1 font-body">
                      Registered Corporate Address
                    </div>
                    <p className="text-ink-soft text-sm leading-relaxed font-body font-light">
                      No. 1423/119/24, Chikkajala Village, Jala Hobli,<br />
                      Dr BR Ambedkar Road, near India Post Payments Bank,<br />
                      Airport Area, Bangalore, Karnataka, India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-5 card border-l-2 border-l-accent">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0 text-accent mt-1">
                    <Phone size={18} />
                  </div>
                  <div>
                    <div className="text-accent text-xs tracking-wider uppercase font-semibold mb-1 font-body">
                      Direct Telephone Lines
                    </div>
                    <div className="space-y-1">
                      <a href="tel:+918152045061" className="block text-ink-soft hover:text-accent text-sm font-body transition-colors">
                        +91 81520 45061
                      </a>
                      <a href="tel:+919108660588" className="block text-ink-soft hover:text-accent text-sm font-body transition-colors">
                        +91 91086 60588
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-5 card border-l-2 border-l-accent">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0 text-accent mt-1">
                    <Mail size={18} />
                  </div>
                  <div>
                    <div className="text-accent text-xs tracking-wider uppercase font-semibold mb-1 font-body">
                      Electronic Mail
                    </div>
                    <a
                      href="mailto:info@sruvora.com"
                      className="block text-ink-soft hover:text-accent text-sm font-body transition-colors break-all"
                    >
                      info@sruvora.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-5 card border-l-2 border-l-accent">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0 text-accent mt-1">
                    <Clock size={18} />
                  </div>
                  <div>
                    <div className="text-accent text-xs tracking-wider uppercase font-semibold mb-1 font-body">
                      Working Hours
                    </div>
                    <p className="text-ink-soft text-sm font-body font-light">
                      Monday to Saturday: 9:00 AM – 6:00 PM IST
                    </p>
                    <p className="text-ink-mute text-xs font-body mt-0.5">
                      Site engineering inspections scheduled by appointment.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Validated Project Enquiry Form */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={0.15}
            variants={fadeUp}
            className="lg:col-span-7"
          >
            <div className="card p-8 sm:p-10 border border-line/20 shadow-card">
              <div className="section-label mb-2">
                <span className="w-6 h-[1.5px] bg-accent inline-block" />
                Project Inquiries
              </div>
              <h2 className="font-heading text-ink text-2xl sm:text-3xl font-bold mb-3">
                Send a Scope Requirement
              </h2>
              <p className="text-ink-soft text-xs sm:text-sm font-body mb-8 font-light">
                Fill out the form below and our engineering desk will get back to you with next steps.
              </p>

              {formState === 'sent' ? (
                <div className="p-8 card text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center mx-auto text-accent">
                    <CheckCircle2 size={30} />
                  </div>
                  <h3 className="font-heading text-ink text-xl font-bold">
                    Enquiry Received
                  </h3>
                  <p className="text-ink-soft text-xs font-body leading-relaxed max-w-md mx-auto font-light">
                    Thank you, {form.name.trim()}. Our team will contact you on <strong className="text-accent">{form.phone.trim()}</strong> or by email shortly. For anything urgent, call our operations desk at <strong className="text-accent">+91 81520 45061</strong>.
                  </p>
                  <button onClick={resetForm} className="btn-outline text-xs mt-4">
                    Send Another Enquiry
                  </button>
                </div>
              ) : formState === 'mailto' ? (
                <div className="p-8 card text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center mx-auto text-accent">
                    <CheckCircle2 size={30} />
                  </div>
                  <h3 className="font-heading text-ink text-xl font-bold">
                    Email Client Initiated
                  </h3>
                  <p className="text-ink-soft text-xs font-body leading-relaxed max-w-md mx-auto font-light">
                    Your project details have been formatted and transferred to your email. If your email application did not launch automatically, feel free to directly call our operations desk at <strong className="text-accent">+91 81520 45061</strong> or email us at <strong className="text-accent">info@sruvora.com</strong>.
                  </p>
                  <button onClick={() => setFormState('idle')} className="btn-outline text-xs mt-4">
                    Edit Information
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Spam trap: hidden from people and screen readers, bots fill it in */}
                  <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                    <label>
                      Leave this field empty
                      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={handleChange} />
                    </label>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-ink-soft text-xs font-semibold uppercase tracking-wider mb-2 font-body">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="e.g. S. Kumar"
                        className={inputClass}
                      />
                      {errors.name && (
                        <p className="text-red-700 text-xs mt-1.5 font-body">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-ink-soft text-xs font-semibold uppercase tracking-wider mb-2 font-body">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@domain.com"
                        className={inputClass}
                      />
                      {errors.email && (
                        <p className="text-red-700 text-xs mt-1.5 font-body">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-ink-soft text-xs font-semibold uppercase tracking-wider mb-2 font-body">
                        Contact Phone *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+91 XXXXX XXXXX"
                        className={inputClass}
                      />
                      {errors.phone && (
                        <p className="text-red-700 text-xs mt-1.5 font-body">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-ink-soft text-xs font-semibold uppercase tracking-wider mb-2 font-body">
                        Primary Service Required
                      </label>
                      <select
                        name="service"
                        value={form.service}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        <option value="">Select a discipline</option>
                        <option value="Residential & Civil Construction">Residential & Civil Construction</option>
                        <option value="Infrastructure & Site Development">Infrastructure & Site Development</option>
                        <option value="Hardscape Works & Paving">Hardscape Works & Paving</option>
                        <option value="Softscape & Landscaping">Softscape & Landscaping</option>
                        <option value="Paver & Kerb Installation">Paver & Kerb Installation</option>
                        <option value="Landscape Design & Planning">Landscape Design & Planning</option>
                        <option value="Irrigation & Drainage Systems">Irrigation & Drainage Systems</option>
                        <option value="Water Features & Fountains">Water Features & Fountains</option>
                        <option value="Wooden Decking & Pergolas">Wooden Decking & Pergolas</option>
                        <option value="Tree Transplantation">Tree Transplantation</option>
                        <option value="Project Planning & BOQ Estimation">Project Planning & BOQ Estimation</option>
                        <option value="Integrated Multi-Service Contract">Integrated Multi-Service Contract</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-ink-soft text-xs font-semibold uppercase tracking-wider mb-2 font-body">
                      Project Details & Site Coordinates *
                    </label>
                    <textarea
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Outline your project location, approximate site dimensions, target timeframe and specific civil or landscaping requirements..."
                      className={`${inputClass} resize-none`}
                    />
                    {errors.message && (
                      <p className="text-red-700 text-xs mt-1.5 font-body">{errors.message}</p>
                    )}
                  </div>

                  {formState === 'error' && (
                    <p role="alert" className="flex items-start gap-2 text-red-700 text-xs font-body">
                      <AlertCircle size={15} className="shrink-0 mt-0.5" />
                      <span>
                        We couldn’t send your enquiry just now. Please try again, or call <strong>+91 81520 45061</strong> or email <strong>info@sruvora.com</strong>.
                      </span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={formState === 'sending'}
                    className="btn-primary w-full justify-center text-xs tracking-widest uppercase py-4 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Send size={15} />
                    <span>{formState === 'sending' ? 'Sending…' : 'Submit Project Details'}</span>
                  </button>

                  <p className="text-[11px] text-ink-mute font-body text-center font-light pt-2">
                    * Your details are used only to respond to this enquiry. You can also reach us directly at <span className="text-accent">info@sruvora.com</span>.
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ——— EMBEDDED LOCATION BANNER ——— */}
      <section className="bg-page-alt py-10 px-6 border-t border-line/20">
        <div className="max-w-7xl mx-auto">
          <div className="card p-8 border border-line/20 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center text-accent shrink-0">
                <MapPin size={24} />
              </div>
              <div>
                <h4 className="font-heading text-ink text-lg font-bold">
                  Chikkajala Village, Jala Hobli, Airport Area
                </h4>
                <p className="text-ink-soft text-xs font-body font-light">
                  Bangalore, Karnataka, India — Strategic access to North Bangalore and the International Airport corridor.
                </p>
              </div>
            </div>

            <a
              href="https://maps.google.com/?q=Chikkajala+Village+Jala+Hobli+Bangalore"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline text-xs whitespace-nowrap"
            >
              Open in Google Maps ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
