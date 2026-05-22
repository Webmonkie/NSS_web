import type { FormEvent, ChangeEvent } from 'react';
import { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence, useMotionValueEvent } from 'motion/react';
import { 
  ArrowRight, ArrowUp, X, Menu, Megaphone,
  MonitorSmartphone, Cpu, SwatchBook, Clapperboard, Gamepad2, Lightbulb,
  Terminal, Sparkles, Rocket, Compass, Layout
} from 'lucide-react';

// Data Arrays
const SERVICES = [
  { title: "Branding & Identity", description: "Logos, visual systems, naming, tone of voice, art direction and brand worlds.", icon: SwatchBook },
  { title: "Marketing & Campaigns", description: "Launch ideas, campaign concepts, social content, ads, landing pages and creative strategy.", icon: Megaphone },
  { title: "Websites & Apps", description: "Responsive websites, product interfaces, mobile apps, dashboards and interactive experiences.", icon: MonitorSmartphone },
  { title: "UI/UX Design", description: "User journeys, wireframes, prototypes, design systems, audits and product improvement.", icon: Layout },
  { title: "Video & Content", description: "AI video, music videos, promos, short-form content, cinematic visuals and storytelling.", icon: Clapperboard },
  { title: "Games & Interactive", description: "Game concepts, playable prototypes, gamified experiences and digital experiments.", icon: Gamepad2 },
  { title: "AI Tools & Automation", description: "Custom AI workflows, product prototypes, content systems and creative production tools.", icon: Cpu },
  { title: "Creative Direction", description: "Concept development, visual direction, product strategy and execution planning.", icon: Compass },
];

const LAB_PROJECTS = [
  { name: "MayMagic", description: "AI fashion, styling and image transformation tool for changing clothing, materials, scenes and visual direction from uploaded photos.", status: "Prototype", img: "https://images.unsplash.com/photo-1550639525-c97d455acf70?w=800&q=80", alt: "MayMagic AI fashion transformation prototype" },
  { name: "CineSpark", description: "Short-form AI video production system for generating rapid cinematic clips, social content and experimental film sequences.", status: "Internal Tool", img: "/images/cine.png", alt: "CineSpark AI video production system" },
  { name: "Musicmaster", description: "Music video generation system that analyses lyrics, emotion, mood and structure to create beat-synced visual direction.", status: "Prototype", img: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80", alt: "Musicmaster AI beats and music video tool" },
  { name: "Brandmaster", description: "Website and brand analysis tool that reviews design, UX, structure, messaging, SEO and visual quality.", status: "Prototype", img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80", alt: "Brandmaster website analysis UX dashboard tool" },
  { name: "Hoi An Companion", description: "Mobile-first local guide and companion app for Hoi An, combining curated places, maps, practical advice, culture, food, nightlife and traveller-friendly recommendations.", status: "Concept", img: "/images/hoi-an.png", alt: "Hoi An Companion mobile guide app concept" },
  { name: "Liminal Lost Media Library", description: "Experimental archive of strange cultural fragments, lost broadcasts, fake media histories, analogue horror, liminal video and uncanny digital artefacts.", status: "Experiment", img: "/images/lim.png", alt: "Liminal Lost Media Library analogue horror archive concept" },
  { name: "Vietnam Driving Simulator", description: "Stylised driving and traffic simulator exploring the chaos, rhythm and humour of Vietnamese roads, scooters, crossings, signage, weather and street life.", status: "Prototype", img: "/images/drive.png", alt: "Vietnam Driving Simulator prototype" },
  { name: "Doors / Infinite Timelines", description: "First-person interactive world of endless white doors, each opening into a different alternate version of Earth, culture, memory or horror.", status: "Experiment", img: "https://images.unsplash.com/photo-1505069190533-da1c9af13346?w=800&q=80", alt: "Doors Infinite Timelines interactive world" },
  { name: "Chaos Roguelike", description: "Retro-inspired tactical magic game built around spellbooks, creature summoning, arena progression and roguelike escalation.", status: "Prototype", img: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80", alt: "Chaos Roguelike tactical magic game" },
  { name: "Bánh Mì Master", description: "Fast, colourful food-cart game where players serve customers, upgrade ingredients and manage the chaos of a Vietnamese street-food rush.", status: "Concept", img: "/images/bahn.png", alt: "Banh Mi Master Vietnamese street-food cart game" },
  { name: "Retro Game Lab", description: "C64 and ZX Spectrum-inspired game reinventions, arcade mechanics, physics prototypes and modernised nostalgic systems.", status: "Ongoing", img: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80", alt: "Retro Game Lab arcade mechanics" },
  { name: "Star Noir Visual System", description: "Music, film and visual identity project combining AI video, electronic music, ritual aesthetics, neon noir and cinematic worldbuilding.", status: "Ongoing", img: "/images/star.png", alt: "Star Noir Visual System neon noir music identity" },
];

const PROCESS = [
  { step: "01", title: "Define the Idea", description: "We clarify the audience, goal, message and opportunity." },
  { step: "02", title: "Shape the Direction", description: "We create the strategy, structure, visuals and experience." },
  { step: "03", title: "Build the Thing", description: "We design, prototype, write, generate, produce or develop the required assets." },
  { step: "04", title: "Launch & Improve", description: "We refine the work into something usable, presentable and ready for the real world." },
];

const LOGOS = [
  { src: "/images/ea.png", alt: "EA Games", text: "EA Games", imgClass: "max-w-[90px] max-h-[36px]" },
  { src: "/images/activision.png", alt: "Activision", text: "Activision", imgClass: "max-w-[105px] max-h-[26px]" },
  { src: "/images/codemasters.png", alt: "Codemasters", text: "Codemasters", imgClass: "max-w-[105px] max-h-[38px]" },
  { src: "/images/nhs.png", alt: "NHS", text: "NHS", imgClass: "max-w-[75px] max-h-[28px]" },
  { src: "/images/levis.png", alt: "Levi's", text: "Levi's", imgClass: "max-w-[70px] max-h-[26px]" },
  { src: "/images/amd.png", alt: "AMD", text: "AMD", imgClass: "max-w-[115px] max-h-[30px]" }
];

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', message: '' });
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '40%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setShowScrollTop(latest > 0.05);
  });

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: "1f6d556a-5b83-437d-b41c-f6586fa0f8b3",
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          message: formData.message,
          subject: `New Project Inquiry from ${formData.name} - Neon Shaman Studios`,
          from_name: "Neon Shaman Studios Website"
        }),
      });
      const result = await response.json();
      if (result.success) {
        setIsSubmitted(true);
        setTimeout(() => {
          setIsContactModalOpen(false);
          setIsSubmitted(false);
          setFormData({ name: '', phone: '', email: '', message: '' });
        }, 2000);
      } else {
        alert("Something went wrong. Please try again.");
      }
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  return (
    <div className="min-h-screen bg-[#070707] text-white font-sans selection:bg-[#ff0055] selection:text-white">
      
      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-[#070707]/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-2 cursor-pointer" onClick={scrollToTop}>
          <img src="/logo.png" alt="Neon Shaman Studios logo" className="h-8 md:h-10 w-auto object-contain" onError={(e) => e.currentTarget.src = "/images/logo.png"} />
        </div>
        
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium tracking-wide text-gray-300 uppercase">
          <button onClick={() => scrollToSection('services')} className="hover:text-white transition-colors">Services</button>
          <button onClick={() => scrollToSection('lab')} className="hover:text-white transition-colors">Lab</button>
          <button onClick={() => scrollToSection('about')} className="hover:text-white transition-colors">About</button>
        </nav>

        <div className="flex items-center gap-4">
          <button onClick={() => setIsContactModalOpen(true)} className="hidden md:block bg-white/10 hover:bg-[#ff0055] hover:text-white border border-white/10 hover:border-[#ff0055] text-[10px] font-bold tracking-widest uppercase px-5 py-2.5 rounded-full transition-all duration-300">
            Start a Project
          </button>
          <button aria-label="Toggle navigation menu" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden text-white p-2">
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.nav 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-[#070707] pt-24 px-6 flex flex-col gap-6 text-xl font-display uppercase tracking-widest"
          >
            <button onClick={() => scrollToSection('services')} className="text-left py-4 border-b border-white/10">Services</button>
            <button onClick={() => scrollToSection('lab')} className="text-left py-4 border-b border-white/10">Lab</button>
            <button onClick={() => scrollToSection('about')} className="text-left py-4 border-b border-white/10">About</button>
            <button onClick={() => { setIsMobileMenuOpen(false); setIsContactModalOpen(true); }} className="mt-8 bg-[#ff0055] text-white py-4 rounded-xl text-center shadow-[0_0_20px_rgba(255,0,85,0.4)]">
              Start a Project
            </button>
          </motion.nav>
        )}
      </AnimatePresence>

      <main>
      {/* Hero Section */}
      <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden pt-24 pb-12">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute -top-10 left-0 right-0 h-[calc(100%+40px)] z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#070707]/70 to-[#070707] z-10" />
          <video 
            autoPlay 
            loop 
            muted 
            playsInline
            className="w-full h-full object-cover object-[center_top]"
          >
            <source src="/images/hero-video.mp4" type="video/mp4" />
          </video>
        </motion.div>

        <div className="relative z-20 text-center px-4 max-w-5xl mx-auto flex flex-col items-center mt-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="flex flex-wrap justify-center gap-3 mb-8">
            <span className="text-xs uppercase tracking-widest border border-white/20 bg-white/5 backdrop-blur-sm px-4 py-1.5 rounded-full text-gray-300">Branding</span>
            <span className="text-xs uppercase tracking-widest border border-white/20 bg-white/5 backdrop-blur-sm px-4 py-1.5 rounded-full text-gray-300">UI/UX</span>
            <span className="text-xs uppercase tracking-widest border border-white/20 bg-white/5 backdrop-blur-sm px-4 py-1.5 rounded-full text-gray-300">Web & Apps</span>
            <span className="text-xs uppercase tracking-widest border border-white/20 bg-white/5 backdrop-blur-sm px-4 py-1.5 rounded-full text-gray-300">Video & Content</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="font-display text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] mb-6 whitespace-pre-line drop-shadow-2xl">
            A Full-Stack Creative Studio<br/>for Brands, Products &<br/><span className="text-[#ff0055] drop-shadow-[0_0_15px_rgba(255,0,85,0.5)]">Digital Experiences</span>
          </motion.h1>
          
          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="text-sm md:text-base text-gray-300 max-w-3xl mb-10 leading-relaxed font-light">
            Neon Shaman Studios creates branding, marketing, websites, apps, UI/UX, video, games, AI tools and digital products for founders, businesses and creative teams.
            <br/><br/>Bring the idea. We shape it, design it, build it and make it ready for the world.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.6 }} className="flex flex-col sm:flex-row items-center gap-4">
            <button onClick={() => setIsContactModalOpen(true)} className="w-full sm:w-auto bg-[#ff0055] text-white font-display font-bold tracking-widest px-8 py-4 rounded-full shadow-[0_0_20px_rgba(255,0,85,0.5)] hover:shadow-[0_0_35px_rgba(255,0,85,0.8)] hover:scale-105 transition-all outline-none uppercase text-sm">
              Start a Project
            </button>
            <button onClick={() => scrollToSection('services')} className="w-full sm:w-auto bg-white/5 border border-white/20 text-white font-display font-medium tracking-widest px-8 py-4 rounded-full hover:bg-white/10 hover:border-white/40 transition-all uppercase text-xs">
              See What We Create
            </button>
          </motion.div>
        </div>
      </section>

      {/* Credibility Strip */}
      <section className="experience-strip border-y border-white/5 bg-[#0a0a0a]" aria-label="Past experience">
        <p className="experience-line">
          Built by a senior creative/product designer with 20+ years across games, UX, AI, video and digital products.
        </p>

        <div className="logo-grid">
          <div className="logo-cell"><img className="logo-img logo-ea" src="/images/ea.png" alt="EA Games" /></div>
          <div className="logo-cell"><img className="logo-img logo-activision" src="/images/activision.png" alt="Activision" /></div>
          <div className="logo-cell"><img className="logo-img logo-codemasters" src="/images/codemasters.png" alt="Codemasters" /></div>
          <div className="logo-cell"><img className="logo-img logo-nhs" src="/images/nhs.png" alt="NHS" /></div>
          <div className="logo-cell"><img className="logo-img logo-levis" src="/images/levis.png" alt="Levi's" /></div>
          <div className="logo-cell"><img className="logo-img logo-amd" src="/images/amd.png" alt="AMD" /></div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 px-6 max-w-7xl mx-auto flex flex-col md:flex-row gap-16 md:gap-24 md:items-stretch items-center">
          <div className="w-full md:w-1/2 relative flex flex-col">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#ff0055]/20 to-transparent blur-3xl -z-10 rounded-full" />
            <div className="min-h-[400px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative group flex-grow">
              <img src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1000&q=80" alt="Neon Shaman Studios creative technology visual" loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070707] to-transparent opacity-80" />
              <div className="absolute bottom-6 left-6 right-6 p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
                <p className="font-mono text-[10px] text-[#00f0ff] uppercase tracking-widest mb-2">Creative Direction</p>
                <p className="text-white font-serif italic text-base leading-snug">"You bring the idea. We shape it, design it, build it and make it impossible to ignore."</p>
              </div>
            </div>
          </div>
        <div className="w-full md:w-1/2 flex flex-col justify-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-8">Creative Direction, Design & Production<br/><span className="text-[#ff0055]">Under One Roof</span></h2>
          <div className="space-y-6 text-gray-300 text-sm md:text-base leading-relaxed font-light">
            <p>Neon Shaman Studios is a founder-led creative studio based in Hoi An, Vietnam. We combine senior UI/UX design, brand thinking, marketing strategy, AI production, video, games and digital product development to help ideas become real.</p>
            <p>From a simple logo or landing page to a full product concept, campaign, app, prototype or visual world, we can shape the idea, design the experience and create the assets needed to bring it to market.</p>
          </div>
        </div>
      </section>

      <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent max-w-5xl mx-auto" />

      {/* Services Section */}
      <section id="services" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="mb-16">
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-wide">What We Create</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }} className="bg-[#111] border border-white/5 rounded-3xl p-8 hover:border-white/10 hover:bg-[#131313] transition-all relative overflow-hidden">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
                  <Icon className="w-6 h-6 text-[#ff0055]" />
                </div>
                <h3 className="text-lg font-bold font-display tracking-wide mb-3">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.description}</p>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Built In-House */}
      <section id="lab" className="py-24 bg-[#0a0a0a] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16">
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-wide mb-4">Built In-House</h2>
            <p className="text-gray-400 text-base max-w-3xl leading-relaxed font-light">
              We build our own tools, prototypes, games and creative systems in-house. These projects show how quickly an idea can move from concept to working product.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {LAB_PROJECTS.map((prod, idx) => (
              <article key={idx} className="bg-[#0f0f0f] border border-white/5 rounded-3xl overflow-hidden shadow-lg">
                <div className="w-full aspect-video bg-[#1a1a1a]">
                  <img src={prod.img} alt={prod.alt} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <div className="p-8">
                  <div className="flex flex-col mb-4 gap-4">
                    <span className="text-[10px] uppercase font-mono tracking-widest px-3 py-1.5 rounded-full bg-white/5 text-gray-300 border border-white/10 w-fit">{prod.status}</span>
                    <h3 className="text-lg font-bold font-display text-white tracking-wide">{prod.name}</h3>
                  </div>
                  <p className="text-sm text-gray-400 leading-relaxed font-light">{prod.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent max-w-5xl mx-auto" />

      {/* Process Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="mb-16">
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-wide text-center">How We Work</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROCESS.map((proc, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }} className="relative bg-[#0d0d0d] border border-white/5 rounded-3xl p-6 overflow-hidden hover:border-[#ff0055]/30 transition-colors">
              <div className="absolute -top-6 -right-6 font-display text-7xl font-black text-white/[0.03] z-0 select-none">{proc.step}</div>
              <div className="relative z-10">
                <span className="text-[#ff0055] font-mono text-xs tracking-widest font-bold mb-3 block">STEP {proc.step}</span>
                <h3 className="text-lg font-bold font-display tracking-wide mb-3 text-white">{proc.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{proc.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Founder Section */}
      <section className="py-24 bg-[#0a0a0a] border-y border-white/5">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row gap-12 items-center">
          <div className="w-full md:w-1/3">
            <div className="aspect-square rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl relative">
              <img src="/images/J.jpg" alt="Jody Coombes founder of Neon Shaman Studios" loading="lazy" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1544168190-79c15427015f?w=800&q=80" }} />
            </div>
          </div>
          <div className="w-full md:w-2/3 md:pl-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-wide mb-6">Founded by Jody Coombes</h2>
            <div className="space-y-6 text-gray-300 text-sm md:text-base leading-relaxed font-light mb-8">
              <p>Jody Coombes is a UK creative director, UI/UX designer and product builder with over 20 years of experience across games, apps, AR/VR, AI tools, digital products, branding, film, music and interactive systems.</p>
              <p>His work spans BAFTA-recognised console games, global entertainment platforms, enterprise systems, mobile products, public sector projects, visual storytelling and experimental AI production.</p>
              <p>Neon Shaman Studios brings that experience into one flexible creative studio: strategy, design, content, product thinking and production capability in one place.</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a href="https://jodyc.co.uk" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#ff0055] text-white px-6 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-[#ff0055]/80 transition-colors">
                View Portfolio <ArrowRight className="w-4 h-4" />
              </a>
              <a href="[ADD_LINKEDIN_URL_HERE]" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-white/20 bg-white/5 text-white px-6 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-white/10 hover:border-white/40 transition-colors">
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section id="contact" className="py-32 px-6 text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-[#ff0055]/5 blur-[120px] rounded-full -z-10" />
        <h2 className="font-display text-4xl md:text-5xl lg:text-5xl font-bold tracking-tight mb-8">Have an idea you want to make real?</h2>
        <p className="text-gray-300 text-lg max-w-2xl mx-auto mb-12 font-light leading-relaxed">
          Whether you need a brand, website, app, campaign, video, prototype, game, AI tool or something harder to define, Neon Shaman Studios can help shape it and create it.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <button onClick={() => setIsContactModalOpen(true)} className="bg-[#ff0055] text-white font-display font-bold tracking-widest px-8 py-4 rounded-full shadow-[0_0_20px_rgba(255,0,85,0.4)] hover:shadow-[0_0_35px_rgba(255,0,85,0.6)] hover:scale-105 transition-all outline-none uppercase text-xs w-full sm:w-auto">
            Start a Project
          </button>
          <a href="mailto:jodycoombes@gmail.com" className="text-gray-400 hover:text-white font-bold tracking-widest uppercase text-xs px-4 py-2 transition-colors">
            Email Us Directly
          </a>
        </div>
      </section>
      
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6 bg-[#070707]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <h4 className="font-display font-bold tracking-widest text-base mb-1">NEON SHAMAN STUDIOS</h4>
            <p className="text-xs text-gray-500 font-mono mb-4">Hoi An, Vietnam</p>
            <p className="text-[11px] text-gray-600 max-w-sm uppercase tracking-wide leading-relaxed mb-6">
              Branding / Marketing / UI/UX / Websites / Apps / Video / Games / AI Tools
            </p>
            <div className="flex flex-wrap gap-6 text-xs font-medium tracking-wide text-gray-400">
              <a href="https://jodyc.co.uk" target="_blank" rel="noopener noreferrer" aria-label="Jody Coombes Portfolio" className="hover:text-white transition-colors">Portfolio</a>
              <a href="[ADD_LINKEDIN_URL_HERE]" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-white transition-colors">LinkedIn</a>
              <a href="mailto:jodycoombes@gmail.com" className="hover:text-white transition-colors">Email</a>
              <button onClick={() => setIsContactModalOpen(true)} className="hover:text-white transition-colors">Contact</button>
            </div>
          </div>
          <div className="text-left md:text-right">
            <p className="text-xs text-gray-600 font-mono tracking-widest">© {new Date().getFullYear()} Neon Shaman Studios.</p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {showScrollTop && (
          <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} onClick={scrollToTop} className="fixed bottom-6 right-6 z-40 bg-[#111] border border-white/10 text-white p-3 rounded-full hover:border-[#ff0055] hover:text-[#ff0055] transition-all">
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Contact Modal */}
      <AnimatePresence>
        {isContactModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-10 w-full max-w-md relative shadow-2xl my-auto">
              <button onClick={() => setIsContactModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white p-2"><X className="w-6 h-6" /></button>
              <h2 className="font-display text-2xl font-bold tracking-wide mb-6 text-center text-white">Start a Project</h2>
              {isSubmitted ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#ff0055]/20 flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-8 h-8 text-[#ff0055]" />
                  </div>
                  <p className="text-xl font-medium">Transmission sent.</p>
                  <p className="text-sm text-gray-400 mt-2">We will review your inquiry shortly.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleContactSubmit} className="flex flex-col gap-4">
                  <div>
                    <label htmlFor="name" className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Your Name</label>
                    <input type="text" id="name" value={formData.name} onChange={handleInputChange} required className="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#ff0055]/50 transition-all" />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Email Address</label>
                    <input type="email" id="email" value={formData.email} onChange={handleInputChange} required className="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#ff0055]/50 transition-all" />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Project Details</label>
                    <textarea id="message" value={formData.message} onChange={handleInputChange} required rows={4} className="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#ff0055]/50 transition-all resize-none"></textarea>
                  </div>
                  <button type="submit" disabled={isSubmitting} className="mt-4 bg-[#ff0055] hover:bg-[#ff0055]/80 disabled:opacity-50 text-white font-bold py-4 px-6 rounded-xl tracking-widest text-sm transition-all shadow-[0_0_15px_rgba(255,0,85,0.3)] w-full uppercase">
                    {isSubmitting ? "Sending..." : "Send Transmission"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
