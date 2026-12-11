import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { CustomCursor, HeroBubbles, useReveal, useTilt } from '../components/Effects';
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Camera,
  Check,
  ChevronDown,
  Instagram,
  Layers3,
  Menu,
  MessageCircle,
  Sofa,
  X,
} from 'lucide-react';
// Imagens ficam em /public: funcionam em qualquer hospedagem (Vercel, Netlify, Hostinger, local)
const roomImage = '/images/sala-sofa.jpg';
const logoIcon = '/images/franca-icone.jpg';
const logoFull = '/images/franca-logo.jpg';

const phone = '(11) 91397 1760';
const instagram = 'https://www.instagram.com/francahigieniza/';
const title = 'França Higieniza | Higienização de sofás, colchões e tapetes';
const description = 'Higienização de sofás, colchões e tapetes. Conheça a França Higieniza e solicite seu orçamento pelo WhatsApp.';

function whatsappFor(subject = 'higienização') {
  const message = `Olá! Vim pelo site e gostaria de um orçamento para ${subject}.`;
  return `https://wa.me/5511913971760?text=${encodeURIComponent(message)}`;
}

const whatsapp = whatsappFor();

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { property: 'og:image', content: '/images/og-image.jpg' },
    ],
  }),
  component: Home,
});

const navItems = [
  { href: '#servicos', label: 'Serviços' },
  { href: '#sobre', label: 'Sobre nós' },
  { href: '#funcionamento', label: 'Como funciona' },
  { href: '#duvidas', label: 'Dúvidas' },
];

const services = [
  {
    icon: Sofa,
    title: 'Sofás e estofados',
    subject: 'sofás e estofados',
    text: 'Limpeza cuidadosa para renovar o sofá que recebe a família, as visitas e os melhores momentos da casa.',
    items: 'Sofás • Poltronas • Cadeiras',
  },
  {
    icon: BedDouble,
    title: 'Colchões',
    subject: 'colchões',
    text: 'Um cuidado especial com o lugar onde você descansa, respeitando o material e orientando cada etapa.',
    items: 'Solteiro • Casal • Queen • King',
  },
  {
    icon: Layers3,
    title: 'Tapetes',
    subject: 'tapetes',
    text: 'Higienização atenta às fibras para cuidar da sujeira acumulada e devolver frescor ao ambiente.',
    items: 'Sala • Quarto • Diferentes tamanhos',
  },
];

const steps = [
  { n: '01', title: 'Mostre o que precisa', text: 'Chame no WhatsApp e envie fotos do sofá, colchão ou tapete.' },
  { n: '02', title: 'Receba a proposta', text: 'A gente avalia o item, conversa sobre o serviço e combina o atendimento.' },
  { n: '03', title: 'Deixe com a França', text: 'No dia combinado, cuidamos da higienização e orientamos você sobre a secagem.' },
];

const questions = [
  { question: 'Como posso solicitar um orçamento?', answer: 'É só chamar no WhatsApp. Envie fotos do sofá, colchão ou tapete e informe seu bairro. Vamos avaliar o que você precisa e conversar sobre o serviço e os horários disponíveis.' },
  { question: 'Quanto tempo demora para secar?', answer: 'O tempo de secagem varia conforme o tecido, o serviço realizado, a ventilação e o clima. Nossa equipe passa a orientação adequada para o seu estofado.' },
  { question: 'A higienização remove todas as manchas?', answer: 'Cada tecido e cada mancha precisam de uma avaliação. A remoção depende da origem da mancha, do tempo e das condições do material. Orientamos você antes do serviço.' },
  { question: 'Quais regiões vocês atendem?', answer: 'Fale com a gente pelo WhatsApp e informe sua cidade e seu bairro para consultar a disponibilidade de atendimento na sua região.' },
];

function Brand() {
  return (
    <a href="#inicio" className="brand" aria-label="França Higieniza, voltar ao início">
      <img src={logoIcon} alt="Logotipo França: Torre Eiffel e extratora" width={64} height={52} />
      <span>FRANÇA<small>HIGIENIZA</small></span>
    </a>
  );
}

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const heroRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  useTilt(mediaRef);
  useReveal();

  return (
    <>
      <CustomCursor />
      <div className="topbar">
        <div className="container topbar-inner">
          <span>Higienização profissional de estofados</span>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> {phone}</a>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Navegação principal">
            {navItems.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
          </nav>
          <a className="header-cta" href={whatsapp} target="_blank" rel="noopener noreferrer">
            Pedir orçamento <ArrowUpRight size={18} />
          </a>
          <button className="mobile-menu" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-nav" aria-label="Navegação no celular">
            {navItems.map((item) => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
            <a className="mobile-nav-cta" href={whatsapp} target="_blank" rel="noopener noreferrer">Conversar no WhatsApp <ArrowUpRight size={18} /></a>
          </nav>
        )}
      </header>

      <main id="inicio" data-testid={ready ? 'site-pronto' : 'site-carregando'}>
        <section className="hero" ref={heroRef}>
          <HeroBubbles hostRef={heroRef} />
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Limpeza que faz bem para a casa</p>
              <h1>Sofá limpo.<br /><em>Casa leve.</em></h1>
              <p className="hero-intro">Higienização de sofás, colchões e tapetes com atendimento próximo e cuidado em cada detalhe.</p>
              <div className="hero-actions">
                <a className="button button-primary" href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={20} /> Pedir orçamento <ArrowRight size={19} />
                </a>
                <a className="text-link" href="#servicos">Conheça os serviços <ArrowRight size={18} /></a>
              </div>
              <p className="hero-note"><Camera size={18} /> Pode mandar uma foto do item no WhatsApp.</p>
            </div>
            <div className="hero-media" ref={mediaRef}>
              <div className="hero-image-wrap">
                <img src={roomImage} width={1400} height={900} alt="Sala com sofá claro e ambiente limpo, imagem ilustrativa" fetchPriority="high" />
                <small className="image-note">Imagem ilustrativa</small>
              </div>
              <div className="hero-caption">
                <span>Cuidado em cada fibra</span>
                <span>Conforto em cada canto</span>
              </div>
            </div>
          </div>
        </section>

        <section className="service-strip" aria-label="Itens atendidos">
          <div className="container service-strip-inner">
            <strong>O que a gente cuida</strong>
            <p>Sofás <span>•</span> Colchões <span>•</span> Tapetes <span>•</span> Poltronas</p>
          </div>
        </section>

        <section id="servicos" className="services">
          <div className="container">
            <div className="section-heading services-heading" data-reveal>
              <div>
                <p className="kicker">Nossos serviços</p>
                <h2>Cada peça pede<br />um <em>cuidado.</em></h2>
              </div>
              <p>O serviço começa entendendo o material, o uso e o que você espera. Assim, cada item recebe a atenção que precisa.</p>
            </div>
            <div className="service-list">
              {services.map(({ icon: Icon, title: serviceTitle, subject, text, items }, index) => (
                <article className="service-row" key={serviceTitle} data-reveal style={{ transitionDelay: `${index * 90}ms` }}>
                  <span className="service-number">0{index + 1}</span>
                  <div className="service-name"><Icon size={34} strokeWidth={1.4} /><h3>{serviceTitle}</h3></div>
                  <div className="service-detail"><p>{text}</p><span>{items}</span></div>
                  <a href={whatsappFor(subject)} target="_blank" rel="noopener noreferrer" className="service-action" aria-label={`Pedir orçamento para ${serviceTitle}`}><ArrowUpRight size={25} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="sobre" className="about">
          <div className="container about-grid">
            <div className="about-heading" data-reveal>
              <p className="kicker kicker-light">Sobre a França</p>
              <h2>A sua casa tem história.<br /><em>A gente ajuda a cuidar dela.</em></h2>
            </div>
            <div className="about-copy" data-reveal>
              <p>O sofá é lugar de descanso, conversa e encontro. O colchão acompanha suas noites. O tapete faz parte da rotina.</p>
              <p>É por isso que a França Higieniza trabalha com atenção ao ambiente e a cada detalhe, sem transformar o atendimento em algo complicado.</p>
              <a className="about-link" href={instagram} target="_blank" rel="noopener noreferrer"><Instagram size={20} /> Acompanhe no Instagram <ArrowUpRight size={18} /></a>
            </div>
          </div>
          <div className="container about-values">
            <div><Check size={20} /><span>Conversa direta</span></div>
            <div><Check size={20} /><span>Atenção ao tecido</span></div>
            <div><Check size={20} /><span>Orçamento sem compromisso</span></div>
          </div>
        </section>

        <section id="funcionamento" className="process">
          <div className="container process-grid">
            <div className="process-intro" data-reveal>
              <p className="kicker">Como funciona</p>
              <h2>Começa com<br /><em>uma foto.</em></h2>
              <p>Você mostra o que precisa e conversa com a gente. Simples assim.</p>
              <a className="button button-primary" href={whatsappFor('higienização e gostaria de enviar fotos')} target="_blank" rel="noopener noreferrer"><Camera size={20} /> Enviar fotos agora</a>
            </div>
            <ol className="process-list">
              {steps.map((step, i) => (
                <li key={step.n} data-reveal style={{ transitionDelay: `${i * 110}ms` }}>
                  <span>{step.n}</span>
                  <div><h3>{step.title}</h3><p>{step.text}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="duvidas" className="faq">
          <div className="container faq-grid">
            <div className="section-heading" data-reveal>
              <p className="kicker">Dúvidas frequentes</p>
              <h2>Antes de chamar,<br /><em>a gente explica.</em></h2>
              <p>Se ainda faltar alguma informação, chame no WhatsApp.</p>
            </div>
            <div className="faq-list">
              {questions.map((item, index) => (
                <div className={`faq-item ${openFaq === index ? 'is-open' : ''}`} key={item.question}>
                  <button aria-expanded={openFaq === index} aria-controls={`resposta${index}`} onClick={() => setOpenFaq(openFaq === index ? null : index)}>
                    {item.question}<ChevronDown size={22} />
                  </button>
                  <div id={`resposta${index}`} hidden={openFaq !== index}><p>{item.answer}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="contact">
          <div className="container contact-inner" data-reveal>
            <div>
              <p className="kicker">Vamos conversar?</p>
              <h2>Manda uma foto.<br /><em>A gente cuida do resto.</em></h2>
            </div>
            <div className="contact-action">
              <p>Conte o que você quer higienizar e receba as orientações para o seu orçamento.</p>
              <a className="button button-dark button-large" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={22} /> Chamar no WhatsApp <ArrowUpRight size={20} /></a>
              <small>Você fala direto com a França pelo {phone}</small>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <img className="footer-logo" src={logoFull} alt="França Limpeza e Higienização" width={160} height={160} loading="lazy" />
          <div className="footer-links">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> {phone}</a>
            <a href={instagram} target="_blank" rel="noopener noreferrer"><Instagram size={18} /> @francahigieniza</a>
          </div>
        </div>
        <div className="container footer-bottom">© 2026 França Higieniza. Todos os direitos reservados.</div>
      </footer>

      <a className="floating-contact" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Conversar com a França no WhatsApp"><MessageCircle size={23} /><span>WhatsApp</span></a>
    </>
  );
}
