import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSiteUser } from '@/hooks/useSiteUser';
import { useTranslation } from 'react-i18next';

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { site, user } = useSiteUser();
  const { t } = useTranslation();

  const siteName = site?.site_name ?? 'Asesor Demo';
  const logo = site?.theme_config?.logo ?? user?.imagen_perfil_usuario ?? null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleContactClick = () => {
    if (user?.telefono_usuario) {
      const waNumber = user.telefono_usuario.replace(/\D/g, '');
      window.open(`https://wa.me/${waNumber}`, '_blank', 'noopener,noreferrer');
    }
  };

  const navigation = [
    { name: 'Inicio', href: '/' },
    { name: 'Propiedades', href: '/propiedades' },
    { name: 'Centro Educativo', href: '/hub' },
  ];

  return (
    <header className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out',
      scrolled ? 'py-3 px-4' : 'py-0'
    )}>
      <nav className={cn(
        'w-full transition-all duration-500 ease-out',
        scrolled
          ? 'max-w-[980px] mx-auto rounded-full px-6 navbar-pill'
          : 'max-w-[1440px] mx-auto px-8 bg-transparent border-b border-transparent'
      )}>
        <div className="flex items-center justify-between h-[72px]">

          {/* ── Logo ── */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
            {logo ? (
              <img src={logo} alt={siteName} className="w-9 h-9 rounded-full object-cover ring-1 ring-gold/40" />
            ) : (
              <div className="w-9 h-9 rounded-full gold-gradient flex items-center justify-center shadow-gold">
                <span className="text-[#0A0A0A] font-black text-sm tracking-tight">EA</span>
              </div>
            )}
            <div>
              <p className="text-cream font-bold text-[15px] tracking-tight leading-none">Asesor Demo</p>
              <p className="text-gold text-[10px] font-semibold tracking-[0.14em] uppercase mt-0.5">
                Asesor Inmobiliario · Saltillo
              </p>
            </div>
          </div>

          {/* ── Desktop Nav ── */}
          <div className="hidden lg:flex items-center gap-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'relative text-[11px] font-bold tracking-[0.12em] uppercase transition-colors duration-200 group',
                  location.pathname === item.href
                    ? 'text-gold'
                    : 'text-cream/50 hover:text-cream'
                )}
              >
                {item.name}
                <span className={cn(
                  'absolute -bottom-0.5 left-0 h-px gold-gradient transition-all duration-300',
                  location.pathname === item.href ? 'w-full' : 'w-0 group-hover:w-full'
                )} />
              </Link>
            ))}
          </div>

          {/* ── CTAs ── */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/solicita-inmueble"
              className="px-5 h-9 rounded-full border border-gold/30 text-cream/70 hover:text-cream hover:border-gold/55 text-[11px] font-bold uppercase tracking-wider transition-all duration-200 flex items-center"
            >
              Solicitar Inmueble
            </Link>
            <button
              onClick={handleContactClick}
              className="px-5 h-9 rounded-full gold-gradient text-[#0A0A0A] text-[11px] font-black uppercase tracking-wider shadow-gold hover:shadow-gold-lg hover:opacity-90 transition-all duration-200 flex items-center gap-1.5"
            >
              <Phone size={12} />
              Contactar
            </button>
          </div>

          {/* ── Mobile toggle ── */}
          <button
            className="lg:hidden p-2 text-cream/70 hover:text-gold transition-colors"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* ── Mobile menu ── */}
        {isOpen && (
          <div className="lg:hidden pb-5 border-t border-gold/10 animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="flex flex-col gap-1 pt-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wide transition-all',
                    location.pathname === item.href
                      ? 'text-gold bg-gold/8'
                      : 'text-cream/60 hover:text-cream hover:bg-white/4'
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-2 px-2 pt-4 border-t border-gold/10 mt-2">
              <Link
                to="/solicita-inmueble"
                onClick={() => setIsOpen(false)}
                className="w-full h-11 rounded-full border border-gold/30 text-cream/70 text-xs font-bold uppercase tracking-wider flex items-center justify-center"
              >
                Solicitar Inmueble
              </Link>
              <button
                onClick={() => { setIsOpen(false); handleContactClick(); }}
                className="w-full h-11 rounded-full gold-gradient text-[#0A0A0A] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-gold"
              >
                <Phone size={13} /> Contactar
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
