import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Map, { Marker, type MapRef } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useProperties } from "@/hooks/useProperties";
import { useSiteUser } from "@/hooks/useSiteUser";
import { Header } from "@/components/layout/Header";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);

const Properties = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { t } = useTranslation();
    const [isDarkMode, setIsDarkMode] = useState(true);
    const { properties, isLoading } = useProperties({ limit: 50 });
    const { user, site } = useSiteUser();

    const operacionMap: Record<string, number> = { venta: 1, renta: 2, preventa: 4 };

    const filteredProperties = useMemo(() => {
        const tipo = searchParams.get("tipo") ?? "";
        const operacion = searchParams.get("operacion") ?? "";
        const ubicacion = searchParams.get("ubicacion") ?? "";
        return properties.filter((p) => {
            if (tipo && p.tipo?.toLowerCase() !== tipo) return false;
            if (operacion && operacionMap[operacion] && p.id_tipo_accion !== operacionMap[operacion]) return false;
            if (ubicacion) {
                const q = ubicacion.toLowerCase();
                const haystack = `${p.nombre} ${p.direccion ?? ""} ${p.colonia ?? ""}`.toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }, [properties, searchParams]);
    const siteName = site?.site_name ?? "Asesor Demo";
    const whatsappPhone = user?.telefono_usuario?.replace(/\D/g, "") ?? "525555555555";
    const urlLat = searchParams.get("lat");
    const urlLng = searchParams.get("lng");
    const mapRef = useRef<MapRef>(null);
    const [mapLoaded, setMapLoaded] = useState(false);
    const [viewState, setViewState] = useState({
        longitude: urlLng ? parseFloat(urlLng) : -99.1332,
        latitude: urlLat ? parseFloat(urlLat) : 19.4326,
        zoom: urlLat && urlLng ? 13 : 11,
    });

    // Fit map to filtered properties whenever they change; fly to URL coords if provided
    useEffect(() => {
        if (!mapLoaded || isLoading) return;
        if (urlLat && urlLng) {
            mapRef.current?.flyTo({
                center: [parseFloat(urlLng), parseFloat(urlLat)],
                zoom: 13,
                duration: 800,
            });
            return;
        }
        const withCoords = filteredProperties.filter(
            (p) => p.latitud != null && p.longitud != null
        );
        if (withCoords.length > 0) {
            let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
            withCoords.forEach((p) => {
                minLng = Math.min(minLng, p.longitud!);
                maxLng = Math.max(maxLng, p.longitud!);
                minLat = Math.min(minLat, p.latitud!);
                maxLat = Math.max(maxLat, p.latitud!);
            });
            if (withCoords.length === 1) {
                mapRef.current?.flyTo({ center: [withCoords[0].longitud!, withCoords[0].latitud!], zoom: 14, duration: 800 });
            } else {
                mapRef.current?.fitBounds(
                    [[minLng, minLat], [maxLng, maxLat]],
                    { padding: 80, maxZoom: 14, duration: 800 }
                );
            }
        } else if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    mapRef.current?.flyTo({
                        center: [pos.coords.longitude, pos.coords.latitude],
                        zoom: 12,
                        duration: 1200,
                    });
                },
                () => {}
            );
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filteredProperties, isLoading, mapLoaded]);

    useEffect(() => {
        document.title = "Property Search Map View";

        // Initial theme check
        setIsDarkMode(document.documentElement.classList.contains("dark"));

        // Listen for theme changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === "class") {
                    setIsDarkMode(document.documentElement.classList.contains("dark"));
                }
            });
        });

        observer.observe(document.documentElement, { attributes: true });
        return () => observer.disconnect();
    }, []);

    return (
        <div className="bg-white dark:bg-[#0f0f0f] text-[#111] dark:text-white font-display h-screen flex flex-col overflow-hidden transition-colors duration-500 pt-[72px]">
            <Header />

            {/* Main Content Split View */}
            <div className="flex flex-1 overflow-hidden relative">
                {/* Left Panel: Property List (40%) */}
                <div className="w-full lg:w-[40%] flex flex-col bg-gray-50 dark:bg-[#0f0f0f] border-r border-gray-200 dark:border-[#333333] overflow-hidden relative z-10 shadow-2xl transition-colors duration-500">
                    {/* Sticky Filters Header */}
                    <div className="shrink-0 p-4 border-b border-gray-200 dark:border-[#333333] bg-white/80 dark:bg-[#141414]/95 backdrop-blur-sm z-10 sticky top-0 transition-colors duration-500">
                        <div className="flex gap-3 flex-wrap">
                            <button className="flex h-9 items-center justify-center gap-x-2 rounded-lg bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333333] hover:border-[#e0a929]/50 transition-colors pl-4 pr-3 group">
                                <p className="text-gray-600 dark:text-gray-200 text-sm font-medium">{t('properties.price_range', 'Rango de Precios')}</p>
                                <span className="material-symbols-outlined text-gray-400 group-hover:text-[#e0a929] text-lg">
                                    expand_more
                                </span>
                            </button>
                            <button className="flex h-9 items-center justify-center gap-x-2 rounded-lg bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333333] hover:border-[#e0a929]/50 transition-colors pl-4 pr-3 group">
                                <p className="text-gray-600 dark:text-gray-200 text-sm font-medium">{t('search.property_type')}</p>
                                <span className="material-symbols-outlined text-gray-400 group-hover:text-[#e0a929] text-lg">
                                    expand_more
                                </span>
                            </button>
                            <button className="flex h-9 items-center justify-center gap-x-2 rounded-lg bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333333] hover:border-[#e0a929]/50 transition-colors pl-4 pr-3 group">
                                <p className="text-gray-600 dark:text-gray-200 text-sm font-medium">{t('properties.operation', 'Operación')}</p>
                                <span className="material-symbols-outlined text-gray-400 group-hover:text-[#e0a929] text-lg">
                                    expand_more
                                </span>
                            </button>
                            <button className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333333] hover:bg-[#e0a929]/20 text-gray-400 hover:text-[#e0a929] transition-colors">
                                <span className="material-symbols-outlined">tune</span>
                            </button>
                        </div>
                        <div className="mt-6 mb-2 flex justify-between items-end">
                            <h3 className="text-[#111] dark:text-white text-2xl font-bold leading-tight">
                                {searchParams.get("ubicacion") || t('properties.all_properties', 'Todas las propiedades')}
                            </h3>
                            <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                                {isLoading ? "..." : t('properties.results_count', { count: filteredProperties.length })}
                            </span>
                        </div>
                    </div>
                    {/* Scrollable List */}
                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 pb-10">
                            {isLoading && (
                                Array.from({ length: 4 }).map((_, i) => (
                                    <div key={i} className="h-56 rounded-xl bg-gray-100 dark:bg-[#1a1a1a] animate-pulse" />
                                ))
                            )}
                            {filteredProperties.map((property) => {
                                const imagen = property.imagenes_propiedades?.[0]?.image_url;
                                const handleWA = (e: React.MouseEvent) => {
                                    e.stopPropagation();
                                    const msg = encodeURIComponent(`Hola, me interesa: ${property.nombre}`);
                                    window.open(`https://wa.me/${whatsappPhone}?text=${msg}`, "_blank");
                                };
                                return (
                                    <div
                                        key={property.id}
                                        onClick={() => navigate(`/propiedad/${property.id}`)}
                                        className="group relative flex flex-col rounded-xl bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-transparent hover:border-[#e0a929]/40 transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_4px_20px_rgba(0,0,0,0.4)] overflow-hidden cursor-pointer"
                                    >
                                        <div className="relative aspect-[4/3] w-full overflow-hidden">
                                            {imagen && (
                                                <div
                                                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                                    style={{ backgroundImage: `url("${imagen}")` }}
                                                />
                                            )}
                                            <button
                                                onClick={handleWA}
                                                className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-[#25D366] hover:border-[#25D366] transition-all duration-300 z-10 shadow-lg"
                                                title="WhatsApp"
                                            >
                                                <span className="material-symbols-outlined text-[18px]">chat</span>
                                            </button>
                                        </div>
                                        <div className="p-4 flex flex-col gap-2">
                                            <div className="flex justify-between items-start">
                                                <h3 className="text-[#111] dark:text-white font-bold text-lg group-hover:text-[#e0a929] transition-colors">
                                                    {formatPrice(property.precio)}
                                                </h3>
                                                <div className="flex items-center gap-1 text-[#e0a929] text-xs font-bold border border-[#e0a929]/20 bg-[#e0a929]/10 px-2 py-1 rounded">
                                                    {property.id_tipo_accion === 2 ? t("properties.for_rent") : t("properties.for_sale")}
                                                </div>
                                            </div>
                                            <p className="text-gray-400 text-sm truncate">{property.nombre}</p>
                                            <p className="text-gray-500 dark:text-gray-500 text-xs truncate">{property.direccion}</p>
                                            <div className="h-px bg-gray-200 dark:bg-[#333333] my-1 w-full" />
                                            <div className="flex items-center justify-between text-gray-400 text-xs mt-1">
                                                <span className="flex items-center gap-1.5">
                                                    <span className="material-symbols-outlined text-[#e0a929] text-[16px]">bed</span>
                                                    <span className="font-medium text-gray-300">{property.habitaciones} {t("properties.beds")}</span>
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <span className="material-symbols-outlined text-[#e0a929] text-[16px]">bathtub</span>
                                                    <span className="font-medium text-gray-300">{property.banios} {t("properties.baths")}</span>
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <span className="material-symbols-outlined text-[#e0a929] text-[16px]">square_foot</span>
                                                    <span className="font-medium text-gray-300">{property.area} m²</span>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right Panel: Map View (60%) */}
                <div className="hidden lg:block lg:w-[60%] h-full bg-gray-100 dark:bg-[#111] relative overflow-hidden transition-colors duration-500">
                    {(() => {
                        const mapboxToken = site?.platform_config?.mapbox_token ?? import.meta.env.VITE_MAPBOX_TOKEN ?? "";
                        return mapboxToken ? (
                            <Map
                                ref={mapRef}
                                {...viewState}
                                onMove={(evt) => setViewState(evt.viewState)}
                                onLoad={() => setMapLoaded(true)}
                                style={{ width: "100%", height: "100%" }}
                                mapStyle={isDarkMode ? "mapbox://styles/mapbox/dark-v11" : "mapbox://styles/mapbox/light-v11"}
                                mapboxAccessToken={mapboxToken}
                            >
                                {filteredProperties
                                    .filter((p) => p.latitud != null && p.longitud != null)
                                    .map((p) => (
                                        <Marker
                                            key={p.id}
                                            longitude={p.longitud!}
                                            latitude={p.latitud!}
                                            anchor="bottom"
                                            onClick={() => navigate(`/propiedad/${p.id}`)}
                                        >
                                            <div
                                                className="bg-[#e0a929] text-black text-xs font-bold px-2 py-1 rounded-full shadow-lg cursor-pointer hover:bg-[#c99520] hover:scale-110 transition-all whitespace-nowrap"
                                                title={p.nombre}
                                            >
                                                {formatPrice(p.precio)}
                                            </div>
                                        </Marker>
                                    ))
                                }
                            </Map>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-[#111]">
                                <div className="w-8 h-8 border-2 border-[#e0a929] border-t-transparent rounded-full animate-spin" />
                            </div>
                        );
                    })()}
                    {/* Floating Search Area Button */}
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10">
                        <button className="flex items-center gap-2 bg-white/90 dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333333] text-[#111] dark:text-white px-4 py-2 rounded-full shadow-lg hover:bg-white dark:hover:bg-white dark:hover:text-black transition-all font-medium text-sm">
                            <span className="material-symbols-outlined text-base">refresh</span>
                            Search this area
                        </button>
                    </div>
                    {/* Map Controls */}
                    <div className="absolute bottom-8 right-8 flex flex-col gap-2 z-10">
                        <button className="bg-white/90 dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333333] text-[#111] dark:text-white p-2 rounded-lg hover:bg-[#e0a929]/10 transition-colors shadow-lg">
                            <span className="material-symbols-outlined block">add</span>
                        </button>
                        <button className="bg-white/90 dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333333] text-[#111] dark:text-white p-2 rounded-lg hover:bg-[#e0a929]/10 transition-colors shadow-lg">
                            <span className="material-symbols-outlined block">remove</span>
                        </button>
                        <button className="bg-white/90 dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333333] text-[#111] dark:text-white p-2 rounded-lg hover:bg-[#e0a929]/10 transition-colors shadow-lg mt-2">
                            <span className="material-symbols-outlined block">my_location</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Properties;