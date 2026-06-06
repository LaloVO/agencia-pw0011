import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { LanguageToggle } from "@/components/LanguageToggle";
import { fetchProperty } from "@/lib/cbf";
import { useSiteUser } from "@/hooks/useSiteUser";
import { Header } from "@/components/layout/Header";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);

const PropertyDetail = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { user, site } = useSiteUser();

  const { data: property, isLoading } = useQuery({
    queryKey: ["property", id],
    queryFn: () => fetchProperty(id!),
    enabled: !!id,
  });

  useEffect(() => {
    document.title = property?.nombre ?? "Propiedad - Homepty";
    document.documentElement.classList.add("dark");
  }, [property]);

  const siteName = site?.site_name ?? "Asesor Demo";
  const whatsappPhone = user?.telefono_usuario?.replace(/\D/g, "") ?? "525555555555";
  const images = property?.imagenes_propiedades?.map((i) => i.image_url) ?? [];

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(
      `Hola, me interesa la propiedad: ${property?.nombre} - ${formatPrice(property?.precio ?? 0)}`
    );
    window.open(`https://wa.me/${whatsappPhone}?text=${msg}`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#211c11] text-white">
        <p>Cargando propiedad...</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#211c11] text-white">
        <p>Propiedad no encontrada.</p>
      </div>
    );
  }

  return (
    <div className="bg-background-light dark:bg-[#211c11] font-display text-[#111418] dark:text-white transition-colors duration-200">
      <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden">
        <Header />

        <div className="layout-container flex h-full grow flex-col">
          <div className="px-4 md:px-10 lg:px-40 flex flex-1 justify-center pt-24 pb-5">
            <div className="layout-content-container flex flex-col max-w-[1200px] flex-1">
              {/* Breadcrumbs */}
              <div className="flex flex-wrap gap-2 px-4 py-2 mb-2">
                <span
                  className="text-[#637588] dark:text-[#c6b795] text-sm font-medium leading-normal hover:underline cursor-pointer"
                  onClick={() => navigate("/")}
                >
                  {t("detail.home")}
                </span>
                <span className="text-[#637588] dark:text-[#c6b795] text-sm font-medium leading-normal">/</span>
                <span
                  className="text-[#637588] dark:text-[#c6b795] text-sm font-medium leading-normal hover:underline cursor-pointer"
                  onClick={() => navigate("/propiedades")}
                >
                  {t("detail.listings")}
                </span>
                <span className="text-[#637588] dark:text-[#c6b795] text-sm font-medium leading-normal">/</span>
                <span className="text-[#111418] dark:text-white text-sm font-medium leading-normal">
                  {property.nombre}
                </span>
              </div>

              {/* Heading */}
              <div className="flex flex-wrap justify-between gap-3 px-4 pb-6">
                <div className="flex min-w-72 flex-col gap-2">
                  <h1 className="text-[#111418] dark:text-white text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
                    {property.nombre}
                  </h1>
                  <div className="flex items-center gap-2 text-[#637588] dark:text-[#c6b795]">
                    <span className="material-symbols-outlined text-[18px]">location_on</span>
                    <p className="text-base font-normal leading-normal">
                      {property.direccion}
                      {property.colonia ? `, ${property.colonia}` : ""}
                    </p>
                  </div>
                </div>
              </div>

              {/* Image Grid */}
              {images.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-3 px-4 h-[400px] md:h-[500px] mb-8">
                  <div className="col-span-1 md:col-span-2 row-span-2 relative group overflow-hidden rounded-xl cursor-pointer">
                    <div
                      className="w-full h-full bg-center bg-no-repeat bg-cover transition-transform duration-700 group-hover:scale-105"
                      style={{ backgroundImage: `url("${images[0]}")` }}
                    />
                  </div>
                  {images.slice(1, 5).map((img, i) => (
                    <div key={i} className="hidden md:block col-span-1 row-span-1 relative group overflow-hidden rounded-xl cursor-pointer">
                      <div
                        className="w-full h-full bg-center bg-no-repeat bg-cover transition-transform duration-700 group-hover:scale-105"
                        style={{ backgroundImage: `url("${img}")` }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Content Split */}
              <div className="flex flex-col lg:flex-row gap-8 px-4">
                {/* Left: Details */}
                <div className="flex-1 flex flex-col gap-8">
                  {/* Key Metrics */}
                  <div className="grid grid-cols-4 gap-4 p-5 rounded-xl bg-[#f0f2f4] dark:bg-[#2c2618] border border-transparent dark:border-[#463c25]">
                    <div className="flex flex-col items-center gap-1 text-center">
                      <span className="material-symbols-outlined text-[#e0a929] text-[28px]">bed</span>
                      <span className="text-[#111418] dark:text-white font-bold text-lg">{property.habitaciones}</span>
                      <span className="text-xs text-[#637588] dark:text-[#c6b795] uppercase tracking-wide">{t("properties.beds")}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 text-center border-l border-[#dce0e5] dark:border-[#463c25]">
                      <span className="material-symbols-outlined text-[#e0a929] text-[28px]">shower</span>
                      <span className="text-[#111418] dark:text-white font-bold text-lg">{property.banios}</span>
                      <span className="text-xs text-[#637588] dark:text-[#c6b795] uppercase tracking-wide">{t("properties.baths")}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 text-center border-l border-[#dce0e5] dark:border-[#463c25]">
                      <span className="material-symbols-outlined text-[#e0a929] text-[28px]">square_foot</span>
                      <span className="text-[#111418] dark:text-white font-bold text-lg">{property.area}</span>
                      <span className="text-xs text-[#637588] dark:text-[#c6b795] uppercase tracking-wide">m²</span>
                    </div>
                    {property.estacionamientos != null && (
                      <div className="flex flex-col items-center gap-1 text-center border-l border-[#dce0e5] dark:border-[#463c25]">
                        <span className="material-symbols-outlined text-[#e0a929] text-[28px]">garage_home</span>
                        <span className="text-[#111418] dark:text-white font-bold text-lg">{property.estacionamientos}</span>
                        <span className="text-xs text-[#637588] dark:text-[#c6b795] uppercase tracking-wide">Parking</span>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {property.descripcion && (
                    <div className="flex flex-col gap-3">
                      <h3 className="text-[#111418] dark:text-white text-xl font-bold">{t("detail.about_property")}</h3>
                      <p className="text-[#637588] dark:text-[#a8a192] text-base leading-relaxed">
                        {property.descripcion}
                      </p>
                    </div>
                  )}
                </div>

                {/* Right: Action Card */}
                <div className="lg:w-[380px] flex-none">
                  <div className="sticky top-6">
                    <div className="bg-white dark:bg-[#2c2618] rounded-xl p-6 shadow-lg border border-[#dce0e5] dark:border-[#463c25]">
                      <div className="mb-6">
                        <p className="text-[#637588] dark:text-[#c6b795] text-sm font-medium mb-1">{t("detail.price")}</p>
                        <h2 className="text-[#e0a929] text-4xl font-black tracking-tight">
                          {formatPrice(property.precio)}
                        </h2>
                        {property.id_tipo_accion === 2 && (
                          <p className="text-[#637588] dark:text-[#a8a192] text-sm mt-1">/mes</p>
                        )}
                      </div>
                      <div className="flex flex-col gap-4 mb-6">
                        <button
                          onClick={handleWhatsApp}
                          className="flex items-center justify-center gap-2 w-full h-12 rounded-lg bg-[#e0a929] hover:bg-[#c99520] text-white font-bold transition-all shadow-lg shadow-[#e0a929]/20"
                        >
                          {t("detail.contact_whatsapp")}
                        </button>
                      </div>
                      {user && (
                        <div className="pt-6 border-t border-[#dce0e5] dark:border-[#463c25]">
                          <div className="flex items-center gap-4">
                            {user.imagen_perfil_usuario ? (
                              <img
                                src={user.imagen_perfil_usuario}
                                alt={user.nombre_usuario}
                                className="size-12 rounded-full object-cover"
                              />
                            ) : (
                              <div className="size-12 rounded-full bg-[#463c25] flex items-center justify-center text-[#e0a929] font-bold text-lg">
                                {user.nombre_usuario?.[0] ?? "S"}
                              </div>
                            )}
                            <div>
                              <p className="text-[#111418] dark:text-white font-bold">{user.nombre_usuario}</p>
                              <p className="text-[#637588] dark:text-[#c6b795] text-xs">{t("detail.agent")}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="py-10 px-4 mt-8 flex flex-col md:flex-row justify-between items-center text-[#637588] dark:text-[#6d6453] border-t border-[#e6e8eb] dark:border-[#463c25]">
            <div className="flex gap-2 items-center mb-4 md:mb-0 cursor-pointer" onClick={() => navigate("/")}>
              <span className="font-bold text-[#111418] dark:text-white uppercase tracking-tight">{siteName}</span>
            </div>
            <p className="text-xs mt-4 md:mt-0">© {new Date().getFullYear()} {siteName}</p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;
