import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSiteUser } from "@/hooks/useSiteUser";
import { Header } from "@/components/layout/Header";
import {
  MapPin, ChevronDown, Home, Building2, Landmark,
  ArrowRight, Phone, Star, Heart, Handshake, Shield, Users
} from "lucide-react";

/* ──────────────────────────────────────────────────────────
   FINGERPRINT ASESOR DEMO:
   - Patrón: hero split magazine (foto-izquierda / texto-derecha) — NO texto bottom-left
   - Secciones: HeroSplit(nueva) → BuscadorCrema(ritmo opuesto a Eduardo) →
                ServiciosStrip(nueva, 3-col) → PropiedadesGrid → AgentStrip(foto inmersiva, nueva) →
                ValoresSection(4-col crema, nueva) → Testimonios(negro) → CTAFinal(crema)
   - Ritmo: negro-foto → crema → negro → negro → negro-foto-bg → crema → negro → crema

   PROHIBIDO copiar de Eduardo (template base):
   - Texto hero alineado bottom-left
   - Timeline Proceso (6 pasos, grid 3x2)
   - Bento tipos de inmueble (4 cards bento)
   - DestinationSection geográfica
   ────────────────────────────────────────────────────────── */

const SERVICIOS = [
  {
    num: "01",
    icon: Home,
    title: "Comprar",
    desc: "Te acompaño en todo el proceso: desde la búsqueda hasta la escritura. Con acceso a las mejores propiedades en Saltillo.",
    cta: "Explorar propiedades",
    href: "/propiedades?operacion=venta",
  },
  {
    num: "02",
    icon: Handshake,
    title: "Vender",
    desc: "Valuación profesional, estrategia de precio y promoción activa. Tu propiedad en las manos correctas.",
    cta: "Solicitar valuación",
    href: "/solicita-inmueble",
  },
  {
    num: "03",
    icon: Building2,
    title: "Rentar",
    desc: "Gestión de rentas residenciales y comerciales. Encontramos el inquilino ideal o la propiedad que buscas.",
    cta: "Ver en renta",
    href: "/propiedades?operacion=renta",
  },
];

const VALORES = [
  { icon: Shield,    label: "Confianza",    desc: "Operaciones transparentes y documentación segura en cada transacción." },
  { icon: Handshake, label: "Compromiso",   desc: "Presente en cada paso del proceso hasta que tengas las llaves en mano." },
  { icon: Star,      label: "Resultados",   desc: "Cerramos el negocio en el menor tiempo posible y al mejor precio." },
  { icon: Heart,     label: "Hogares",      desc: "Más que una casa — ayudo a familias a crear el hogar que merecen." },
];

const TESTIMONIALS = [
  { name: "Patricia V.", zone: "Saltillo Norte", text: "Asesor Demo me ayudó a vender mi casa en 3 semanas. Profesional, honesta y siempre disponible.", stars: 5 },
  { name: "Miguel A.", zone: "Colonia Del Valle", text: "Gracias a Asesor Demo compré mi primera casa con crédito Infonavit sin complicaciones. 100% recomendada.", stars: 5 },
  { name: "Laura G.", zone: "Zona Residencial", text: "Encontré el departamento que buscaba en menos de 2 semanas. Atención personalizada de principio a fin.", stars: 5 },
];

export default function Index() {
  const navigate = useNavigate();
  const { site, user } = useSiteUser();
  const mapboxToken = (site?.platform_config?.mapbox_token ?? "").trim();

  const [operationType, setOperationType] = useState("sale");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number; name: string } | null>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const advisorPhoto = user?.imagen_perfil_usuario ?? null;
  const whatsappPhone = user?.telefono_usuario?.replace(/\D/g, "") ?? "528441768956";

  useEffect(() => {
    document.title = "Asesor Demo · Asesor Inmobiliario Saltillo";
    document.documentElement.classList.add("dark");
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node))
        setShowSuggestions(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    if (!location.trim() || !mapboxToken) { setSuggestions([]); return; }
    if (selectedCoords && location === selectedCoords.name) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(location)}.json?access_token=${mapboxToken}&limit=5&types=neighborhood,locality,place,address&country=mx,us`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.features ?? []);
          setShowSuggestions(true);
        }
      } catch (_) {}
    }, 300);
    return () => clearTimeout(timer);
  }, [location, selectedCoords, mapboxToken]);

  const handleSuggestionClick = (feat: any) => {
    const [lng, lat] = feat.center;
    setLocation(feat.place_name);
    setSelectedCoords({ lat, lng, name: feat.place_name });
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleSearch = async () => {
    const params = new URLSearchParams();
    if (location) params.set("ubicacion", location);
    if (propertyType) params.set("tipo", propertyType);
    const opMap: Record<string, string> = { sale: "venta", rent: "renta", presale: "preventa" };
    params.set("operacion", opMap[operationType] ?? operationType);
    if (selectedCoords) {
      params.set("lat", String(selectedCoords.lat));
      params.set("lng", String(selectedCoords.lng));
    } else if (location.trim() && mapboxToken) {
      try {
        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(location)}.json?access_token=${mapboxToken}&limit=1&country=mx,us`
        );
        if (res.ok) {
          const d = await res.json();
          const f = d.features?.[0];
          if (f) {
            const [lng, lat] = f.center;
            params.set("lat", String(lat));
            params.set("lng", String(lng));
          }
        }
      } catch (_) {}
    }
    navigate(`/propiedades?${params.toString()}`);
  };

  return (
    <div className="bg-[#0A0A0A] text-[#F0EAD8] font-sans overflow-x-hidden antialiased">
      <Header />

      {/* ════════════════════════════════════════════════════════
          HERO — Magazine split: foto-izquierda / texto-derecha
          FINGERPRINT: opuesto a Eduardo (texto bottom-left, sin foto asesora)
          Ritmo: negro con foto de propiedad + tarjeta de asesora prominente
      ════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen w-full flex flex-col md:flex-row overflow-hidden">

        {/* ── Lado izquierdo: Foto de propiedad (58%) ── */}
        <div className="relative w-full md:w-[58%] min-h-[55vh] md:min-h-screen order-2 md:order-1 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&q=85&auto=format&fit=crop"
            alt="Propiedad premium Saltillo"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* Gradiente hacia el panel de texto */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0A0A0A]/10 to-[#0A0A0A]/90" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/70 via-transparent to-[#0A0A0A]/30" />

          {/* Tarjeta de asesora flotante — esquina inferior izquierda */}
          <div className="absolute bottom-8 left-8 flex items-center gap-4 z-10">
            {advisorPhoto ? (
              <img
                src={advisorPhoto}
                alt="Asesor Demo"
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-gold/60 shadow-gold"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl gold-gradient flex items-center justify-center shadow-gold">
                <span className="text-[#0A0A0A] font-black text-xl">EA</span>
              </div>
            )}
            <div>
              <p className="font-black text-[#F0EAD8] text-base tracking-tight leading-tight">Asesor Demo</p>
              <p className="text-gold text-[11px] font-bold uppercase tracking-widest">Asesor Inmobiliario</p>
              <p className="text-[#F0EAD8]/50 text-[10px] font-medium mt-0.5">Saltillo, Coahuila</p>
            </div>
          </div>
        </div>

        {/* ── Lado derecho: Texto editorial (42%) ── */}
        <div className="relative w-full md:w-[42%] min-h-[60vh] md:min-h-screen flex flex-col justify-center order-1 md:order-2 bg-[#0A0A0A] px-8 md:px-12 pt-28 md:pt-0">
          {/* Línea dorada vertical — separador editorial */}
          <div className="absolute left-0 top-1/4 bottom-1/4 hidden md:block w-px gold-gradient opacity-40" />

          <div className="max-w-sm md:max-w-none animate-slide-up">

            {/* Headline */}
            <h1 className="font-black text-5xl md:text-6xl xl:text-7xl leading-[0.9] tracking-[-0.03em] text-[#F0EAD8] mb-6">
              MÁS QUE<br />
              UNA <span className="gold-gradient-text">CASA,</span><br />
              <span className="text-3xl md:text-4xl xl:text-5xl font-bold italic text-[#F0EAD8]/70 tracking-normal">
                creamos hogares.
              </span>
            </h1>

            <p className="text-[#F0EAD8]/50 text-sm font-medium max-w-xs mb-10 leading-relaxed">
              Confianza, compromiso y resultados en cada operación.<br />
              Renta, compra o vende tu propiedad de forma segura en Saltillo.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 mb-10">
              <button
                onClick={() => navigate('/propiedades')}
                className="flex items-center gap-2 px-7 py-4 gold-gradient text-[#0A0A0A] rounded-full font-black text-sm uppercase tracking-wider shadow-gold hover:shadow-gold-lg hover:opacity-90 transition-all"
              >
                <Home size={15} /> Ver Propiedades
              </button>
              <button
                onClick={() => {
                  document.getElementById('buscador')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex items-center gap-2 px-7 py-4 border border-gold/30 hover:border-gold/60 text-[#F0EAD8]/70 hover:text-[#F0EAD8] rounded-full font-bold text-sm uppercase tracking-wider transition-all"
              >
                Buscar Inmueble
              </button>
            </div>

            {/* Micro-stats */}
            <div className="flex items-center gap-6 pt-8 border-t border-white/6">
              {[
                { value: "100%", label: "Personalizado" },
                { value: "844", label: "WhatsApp directo" },
                { value: "Saltillo", label: "Coahuila, MX" },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="font-black text-[#F0EAD8] text-sm tracking-tight">{value}</p>
                  <p className="text-[#F0EAD8]/35 text-[10px] font-semibold uppercase tracking-wider">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 right-8 hidden md:flex flex-col items-center gap-2 text-[#F0EAD8]/25 animate-bounce z-20">
          <span className="text-[10px] font-bold tracking-widest uppercase rotate-90 mb-4">Scroll</span>
          <ChevronDown size={18} />
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          BUSCADOR — Strip crema cálido (ritmo OPUESTO al negro de Eduardo)
          Eduardo: buscador negro · Asesor Demo: buscador crema
      ════════════════════════════════════════════════════════ */}
      <section id="buscador" className="bg-[#F5F0E8] border-y border-[#C9A84C]/20 py-14">
        <div className="max-w-[1100px] mx-auto px-6">
          <p className="text-[#0A0A0A]/50 text-[11px] font-black tracking-[0.2em] uppercase mb-6 text-center">
            ¿Qué estás buscando?
          </p>

          {/* Operation tabs */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex bg-white rounded-full p-1 border border-[#C9A84C]/20 shadow-sm gap-1">
              {[{ id: "sale", label: "Comprar" }, { id: "rent", label: "Rentar" }, { id: "presale", label: "Preventa" }].map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setOperationType(id)}
                  className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 ${
                    operationType === id
                      ? 'gold-gradient text-[#0A0A0A] shadow-gold'
                      : 'text-[#0A0A0A]/40 hover:text-[#0A0A0A]/70'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Inputs row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">

            {/* Location */}
            <div className="md:col-span-5 relative" ref={suggestionsRef}>
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MapPin size={15} className="text-gold/60" />
              </div>
              <input
                className="w-full h-14 bg-white border border-[#C9A84C]/25 focus:border-[#C9A84C]/60 rounded-2xl pl-11 pr-4 text-[#0A0A0A] placeholder-[#0A0A0A]/30 text-sm font-medium outline-none transition-all shadow-sm"
                placeholder="Colonia, municipio, zona..."
                value={location}
                onChange={(e) => { setLocation(e.target.value); setSelectedCoords(null); }}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                autoComplete="off"
              />
              {showSuggestions && suggestions.length > 0 && (
                <ul className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#C9A84C]/20 rounded-2xl overflow-hidden z-50 shadow-lg">
                  {suggestions.map((feat) => (
                    <li
                      key={feat.id}
                      onMouseDown={() => handleSuggestionClick(feat)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-[#C9A84C]/6 cursor-pointer text-sm text-[#0A0A0A]/60 hover:text-[#0A0A0A] transition-colors border-b border-black/4 last:border-0"
                    >
                      <MapPin size={12} className="text-gold shrink-0" />
                      <span className="truncate">{feat.place_name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Type */}
            <div className="md:col-span-4 relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Home size={15} className="text-gold/60" />
              </div>
              <select
                className="w-full h-14 bg-white border border-[#C9A84C]/25 focus:border-[#C9A84C]/60 rounded-2xl pl-11 pr-10 text-[#0A0A0A] text-sm font-medium outline-none transition-all appearance-none cursor-pointer shadow-sm"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
              >
                <option value="">Tipo de propiedad</option>
                <option value="casa">Casa</option>
                <option value="departamento">Departamento</option>
                <option value="terreno">Terreno</option>
                <option value="oficina">Oficina</option>
                <option value="local">Local Comercial</option>
                <option value="bodega">Bodega</option>
              </select>
              <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#0A0A0A]/30 pointer-events-none" />
            </div>

            {/* Button */}
            <div className="md:col-span-3">
              <button
                onClick={handleSearch}
                className="w-full h-14 gold-gradient text-[#0A0A0A] rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-gold hover:shadow-gold-lg hover:opacity-90 active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-lg">search</span>
                Buscar
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          SERVICIOS — Strip negro 3 columnas con número índice
          NUEVA sección — no existe en Eduardo (él tiene bento de tipos de inmueble)
          Fingerprint: 3-column dark strip con separadores dorados
      ════════════════════════════════════════════════════════ */}
      <section className="py-24 bg-[#0A0A0A]">
        <div className="max-w-[1200px] mx-auto px-6">

          {/* Header */}
          <div className="flex items-end justify-between mb-16">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-8 gold-gradient" />
                <span className="text-gold text-[11px] font-bold tracking-[0.2em] uppercase">Lo que hago</span>
              </div>
              <h2 className="font-black text-4xl md:text-5xl text-[#F0EAD8] tracking-tight leading-none">
                MIS<br /><span className="gold-gradient-text">SERVICIOS</span>
              </h2>
            </div>
            <button
              onClick={() => navigate('/propiedades')}
              className="hidden md:flex items-center gap-2 text-[#F0EAD8]/40 hover:text-gold text-xs font-bold uppercase tracking-wider transition-colors group"
            >
              Ver propiedades
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* 3-column dark strip separado por líneas doradas */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gold/10 border border-gold/10 rounded-3xl overflow-hidden">
            {SERVICIOS.map(({ num, icon: Icon, title, desc, cta, href }) => (
              <div
                key={num}
                className="group relative p-8 md:p-10 bg-[#0D0D0D] hover:bg-[#111] transition-colors duration-300 overflow-hidden cursor-pointer"
                onClick={() => navigate(href)}
              >
                {/* Número watermark */}
                <span className="absolute top-6 right-8 font-black text-7xl text-white/3 select-none leading-none">
                  {num}
                </span>

                {/* Icon */}
                <div className="w-12 h-12 rounded-2xl gold-gradient flex items-center justify-center mb-7 shadow-gold">
                  <Icon size={22} className="text-[#0A0A0A]" />
                </div>

                <h3 className="font-black text-[#F0EAD8] text-2xl tracking-tight mb-3">{title}</h3>
                <p className="text-[#F0EAD8]/40 text-sm leading-relaxed font-medium mb-8">{desc}</p>

                {/* CTA inline */}
                <div className="flex items-center gap-2 text-gold text-xs font-black uppercase tracking-wider group-hover:gap-3 transition-all">
                  {cta}
                  <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                </div>

                {/* Glow on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: 'radial-gradient(circle at 80% 20%, hsl(42 56% 54% / 0.05) 0%, transparent 65%)' }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          PROPIEDADES GRID — Strip negro oscuro
          Similar concepto a Eduardo pero con header centrado y layout 4-col uniforme
      ════════════════════════════════════════════════════════ */}
      <section className="py-24 bg-[#080808] border-t border-gold/8">
        <div className="max-w-[1200px] mx-auto px-6">

          {/* Header centrado (Eduardo usa header izquierda) */}
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="h-px w-8 gold-gradient" />
              <span className="text-gold text-[11px] font-bold tracking-[0.2em] uppercase">Portafolio</span>
              <div className="h-px w-8 gold-gradient" />
            </div>
            <h2 className="font-black text-4xl md:text-5xl text-[#F0EAD8] tracking-tight leading-none mb-4">
              ENCUENTRA TU<br /><span className="gold-gradient-text">PROPIEDAD</span>
            </h2>
            <p className="text-[#F0EAD8]/40 text-sm font-medium max-w-sm mx-auto leading-relaxed">
              Casas, departamentos, terrenos y más en Saltillo y Coahuila.
            </p>
          </div>

          {/* Category tiles — horizontal strip de 4 uniformes */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { icon: Home,      label: "Casas",         href: "/propiedades?tipo=casa&operacion=venta", accent: true },
              { icon: Building2, label: "Departamentos", href: "/propiedades?tipo=departamento",         accent: false },
              { icon: Landmark,  label: "Terrenos",      href: "/propiedades?tipo=terreno",              accent: false },
              { icon: Users,     label: "Preventa",      href: "/propiedades?operacion=preventa",        accent: false },
            ].map(({ icon: Icon, label, href, accent }) => (
              <button
                key={label}
                onClick={() => navigate(href)}
                className={`
                  group flex flex-col items-center justify-center gap-3 py-10 rounded-2xl border transition-all duration-200
                  ${accent
                    ? 'bg-gold/8 border-gold/25 hover:bg-gold/12'
                    : 'bg-[#111] border-white/5 hover:border-gold/20 hover:bg-[#141414]'
                  }
                `}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accent ? 'gold-gradient shadow-gold' : 'bg-[#1E1E1E]'}`}>
                  <Icon size={20} className={accent ? 'text-[#0A0A0A]' : 'text-gold'} />
                </div>
                <span className={`font-black text-sm tracking-tight ${accent ? 'text-[#F0EAD8]' : 'text-[#F0EAD8]/60 group-hover:text-[#F0EAD8]'}`}>
                  {label}
                </span>
              </button>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={() => navigate('/propiedades')}
              className="inline-flex items-center gap-2 px-8 py-4 border border-gold/25 hover:border-gold/50 text-[#F0EAD8]/60 hover:text-[#F0EAD8] rounded-full font-bold text-sm uppercase tracking-wider transition-all group"
            >
              Ver todo el catálogo <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          AGENT STRIP — Foto inmersiva como fondo completo
          NUEVA sección — no existe en Eduardo en ninguna forma
          Fingerprint: foto asesora como background + texto editorial encima
      ════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[600px] flex items-center overflow-hidden">
        {advisorPhoto ? (
          <img
            src={advisorPhoto}
            alt="Asesor Demo — Asesor Inmobiliario"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
        ) : (
          <img
            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1400&q=80&auto=format&fit=crop"
            alt="Asesor Inmobiliario Saltillo"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/92 via-[#0A0A0A]/75 to-[#0A0A0A]/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/80 via-transparent to-[#0A0A0A]/60" />

        {/* Content */}
        <div className="relative z-10 max-w-[1200px] mx-auto px-6 py-24 md:py-32">
          <div className="max-w-lg">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8 gold-gradient" />
              <span className="text-gold text-[11px] font-bold tracking-[0.2em] uppercase">Sobre mí</span>
            </div>

            <h2 className="font-black text-4xl md:text-5xl text-white leading-tight tracking-tight mb-6">
              AGENCIA<br />
              <span className="gold-gradient-text">AGUIRRE</span>
            </h2>

            <p className="text-white/70 text-base leading-relaxed font-medium mb-4">
              Asesor inmobiliario en Saltillo, Coahuila. Con experiencia en compraventa y renta de propiedades residenciales, me especializo en encontrar el inmueble que se adapta a tu vida y presupuesto.
            </p>
            <p className="text-white/50 text-sm leading-relaxed font-medium mb-10">
              Cada cliente merece atención personalizada y acompañamiento real — de la búsqueda a la entrega de llaves.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate('/solicita-inmueble')}
                className="flex items-center gap-2 px-7 py-4 gold-gradient text-[#0A0A0A] rounded-full font-black text-sm uppercase tracking-wider shadow-gold hover:shadow-gold-lg hover:opacity-90 transition-all"
              >
                <Home size={15} /> Solicitar Inmueble
              </button>
              <a
                href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent("Hola Asesor Demo, me gustaría recibir asesoría inmobiliaria.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-7 py-4 border border-white/20 hover:border-white/40 text-white/70 hover:text-white rounded-full font-bold text-sm uppercase tracking-wider transition-all"
              >
                <Phone size={15} /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          VALORES — 4-column horizontal strip crema
          NUEVA sección — no existe en Eduardo
          Fingerprint: valores de marca sobre fondo crema cálido
      ════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-[#F5F0E8] border-y border-[#C9A84C]/15">
        <div className="max-w-[1200px] mx-auto px-6">

          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9A84C]" />
              <span className="text-[#0A0A0A]/40 text-[11px] font-bold tracking-[0.2em] uppercase">Mi promesa</span>
              <div className="h-px w-8 bg-gradient-to-l from-transparent to-[#C9A84C]" />
            </div>
            <h2 className="font-black text-4xl md:text-5xl text-[#0A0A0A] tracking-tight leading-none">
              POR QUÉ<br />ELEGIRME
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-px bg-[#C9A84C]/12 rounded-2xl overflow-hidden border border-[#C9A84C]/12">
            {VALORES.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="bg-[#F5F0E8] p-8 hover:bg-white transition-colors duration-200">
                <div className="w-11 h-11 rounded-xl gold-gradient flex items-center justify-center mb-5 shadow-gold">
                  <Icon size={20} className="text-[#0A0A0A]" />
                </div>
                <p className="font-black text-[#0A0A0A] text-lg mb-2 tracking-tight">{label}</p>
                <p className="text-[#0A0A0A]/50 text-sm leading-relaxed font-medium">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          TESTIMONIOS — Strip negro
          Eduardo usó crema para testimonios — Asesor Demo usa negro para diferenciar ritmo
      ════════════════════════════════════════════════════════ */}
      <section className="py-24 bg-[#0A0A0A]">
        <div className="max-w-[1200px] mx-auto px-6">

          <div className="mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 gold-gradient" />
              <span className="text-gold text-[11px] font-bold tracking-[0.2em] uppercase">Testimonios</span>
            </div>
            <h2 className="font-black text-4xl md:text-5xl text-[#F0EAD8] tracking-tight leading-none">
              LO QUE DICEN<br />MIS CLIENTES
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, zone, text, stars }) => (
              <div key={name} className="bg-[#111] rounded-3xl p-8 border border-white/6 hover-lift">
                <div className="flex gap-1 mb-5">
                  {[...Array(stars)].map((_, i) => (
                    <Star key={i} size={14} className="fill-[#C9A84C] text-[#C9A84C]" />
                  ))}
                </div>
                <p className="text-[#F0EAD8]/60 text-sm leading-relaxed font-medium mb-6">"{text}"</p>
                <div className="border-t border-white/6 pt-5">
                  <p className="font-black text-[#F0EAD8] text-sm">{name}</p>
                  <p className="text-gold text-[10px] font-bold uppercase tracking-wider mt-0.5">{zone}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          CTA FINAL — Strip crema (Eduardo usó negro — Asesor Demo crema para diferenciar)
      ════════════════════════════════════════════════════════ */}
      <section className="py-28 bg-[#F5F0E8] relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-[#C9A84C]/30" />

        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] rounded-full opacity-20"
            style={{ background: 'radial-gradient(ellipse, #C9A84C 0%, transparent 70%)' }}
          />
        </div>

        <div className="relative max-w-[700px] mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-10 bg-gradient-to-r from-transparent to-[#C9A84C]" />
            <Heart size={16} className="text-[#C9A84C] fill-[#C9A84C]" />
            <div className="h-px w-10 bg-gradient-to-l from-transparent to-[#C9A84C]" />
          </div>
          <h2 className="font-black text-5xl md:text-6xl text-[#0A0A0A] tracking-[-0.03em] leading-[0.9] mb-6">
            CREEMOS TU<br /><span style={{ color: '#C9A84C' }}>HOGAR</span> HOY.
          </h2>
          <p className="text-[#0A0A0A]/45 text-base font-medium mb-12 max-w-sm mx-auto leading-relaxed">
            Una llamada y te ayudo a encontrar, vender o rentar tu propiedad con confianza y resultados.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/solicita-inmueble')}
              className="flex items-center gap-2 px-9 py-4 gold-gradient text-[#0A0A0A] rounded-full font-black text-sm uppercase tracking-wider shadow-gold hover:shadow-gold-lg hover:opacity-90 transition-all"
            >
              <Home size={16} /> Solicitar Inmueble
            </button>
            <a
              href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent("Hola Asesor Demo, me gustaría recibir asesoría.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-9 py-4 bg-transparent border border-[#C9A84C]/40 hover:border-[#C9A84C]/80 text-[#0A0A0A]/60 hover:text-[#0A0A0A] rounded-full font-bold text-sm uppercase tracking-wider transition-all"
            >
              <Phone size={16} /> WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          FOOTER — Negro profundo
      ════════════════════════════════════════════════════════ */}
      <footer className="bg-[#060606] border-t border-gold/10 pt-16 pb-8">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">

            {/* Brand */}
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                {advisorPhoto ? (
                  <img src={advisorPhoto} alt="Asesor Demo" className="w-10 h-10 rounded-full object-cover ring-1 ring-gold/40" />
                ) : (
                  <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center">
                    <span className="text-[#0A0A0A] font-black text-sm">EA</span>
                  </div>
                )}
                <div>
                  <p className="font-black text-[#F0EAD8] text-base tracking-tight">Asesor Demo</p>
                  <p className="text-gold text-[10px] font-bold uppercase tracking-widest">Asesor Inmobiliario</p>
                </div>
              </div>
              <p className="text-[#F0EAD8]/30 text-sm leading-relaxed max-w-xs font-medium">
                Más que una casa, creamos hogares. Confianza, compromiso y resultados en cada operación.
              </p>
              <div className="flex items-center gap-2">
                <MapPin size={13} className="text-gold" />
                <span className="text-[#F0EAD8]/40 text-xs font-medium">Saltillo, Coahuila, México</span>
              </div>
            </div>

            {/* Nav */}
            <div>
              <p className="text-[#F0EAD8]/25 text-[10px] font-bold uppercase tracking-[0.2em] mb-6">Navegación</p>
              <ul className="space-y-3">
                {[
                  { label: "Propiedades", href: "/propiedades" },
                  { label: "Centro Educativo", href: "/hub" },
                  { label: "Solicitar Inmueble", href: "/solicita-inmueble" },
                ].map(({ label, href }) => (
                  <li key={label}>
                    <a href={href} className="text-[#F0EAD8]/40 hover:text-gold text-sm font-medium transition-colors flex items-center gap-2 group">
                      <ArrowRight size={11} className="opacity-0 group-hover:opacity-100 transition-opacity text-gold" />
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <p className="text-[#F0EAD8]/25 text-[10px] font-bold uppercase tracking-[0.2em] mb-6">Contacto</p>
              <div className="space-y-3 mb-5">
                <a
                  href={`https://wa.me/${whatsappPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[#F0EAD8]/40 hover:text-gold text-sm font-medium transition-colors"
                >
                  <Phone size={13} className="text-gold" />
                  8441768956
                </a>
                <div className="flex items-center gap-3 text-[#F0EAD8]/40 text-sm font-medium">
                  <MapPin size={13} className="text-gold" />
                  Saltillo, Coahuila
                </div>
              </div>
              <div className="flex gap-3">
                {[
                  { label: "FB", href: "https://www.facebook.com/profile.php?id=61565334767141" },
                  { label: "WA", href: `https://wa.me/${whatsappPhone}` },
                ].map(({ label, href }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#1A1A1A] border border-white/8 hover:border-gold/40 hover:text-gold flex items-center justify-center text-[#F0EAD8]/40 text-xs font-black transition-all">
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
            <p className="text-[#F0EAD8]/20 text-xs font-medium">
              © 2025 Asesor Demo · Asesor Inmobiliario Saltillo
            </p>
            <div className="flex gap-5">
              {["Privacidad", "Términos"].map((l) => (
                <a key={l} href="#" className="text-[#F0EAD8]/20 hover:text-[#F0EAD8]/50 text-xs transition-colors">{l}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
