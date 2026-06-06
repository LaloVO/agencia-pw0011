const getBaseUrl = () => {
  const envUrl = import.meta.env.VITE_CBF_API_URL as string;
  if (envUrl && envUrl.trim() !== "" && envUrl.trim() !== "undefined") return envUrl.trim();
  if (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"))
    return "http://localhost:3000/api/cbf";
  return "https://homepty-cbf-tite-testing-chi.vercel.app/api/cbf";
};
const BASE_URL = getBaseUrl();
// Asesor Demo — reemplazar con cbf_api_key de user_sites una vez registrada
const API_KEY  = (import.meta.env.VITE_CBF_API_KEY as string) || "cbf_live_PENDING_UUID";

const headers = () => ({
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
});

// ── Types (reflect propiedades table columns) ──────────────────────────────

export interface CBFImage {
  id: number;
  id_propiedad: number;
  image_url: string;
  created_at: string;
}

export interface CBFProperty {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipo: string;
  precio: number;
  area: number;
  area_construida: number | null;
  habitaciones: number;
  banios: number;
  estacionamientos: number | null;
  direccion: string;
  colonia: string | null;
  id_tipo_accion: number;
  latitud: number | null;
  longitud: number | null;
  created_at: string;
  imagenes_propiedades: CBFImage[];
  ciudad_nombre: string | null;
  estado_nombre: string | null;
  pais_nombre: string | null;
}

export interface CBFUser {
  id: string;
  nombre_usuario: string;
  email_usuario: string;
  telefono_usuario: string | null;
  imagen_perfil_usuario: string | null;
  descripcion_usuario: string | null;
  actividad_usuario: string | null;
}

export interface CBFSite {
  id: string;
  site_name: string;
  subdomain: string | null;
  theme_config: {
    primaryColor: string;
    secondaryColor: string;
    logo: string | null;
    banner: string | null;
    fontFamily: string;
  };
  platform_config?: {
    mapbox_token?: string | null;
  };
}

// ── API functions ──────────────────────────────────────────────────────────

export async function fetchSiteUser(): Promise<{ user: CBFUser; site: CBFSite }> {
  const res = await fetch(`${BASE_URL}/user`, { headers: headers() });
  if (!res.ok) throw new Error("Error fetching user");
  const data = await res.json();
  return data.data;
}

export async function fetchProperties(params?: {
  limit?: number;
  offset?: number;
}): Promise<{ data: CBFProperty[]; pagination: { limit: number; offset: number; total: number } }> {
  const qs = new URLSearchParams({
    limit: String(params?.limit ?? 50),
    offset: String(params?.offset ?? 0),
  });
  const res = await fetch(`${BASE_URL}/properties?${qs}`, { headers: headers() });
  if (!res.ok) throw new Error("Error fetching properties");
  return res.json();
}

export async function fetchProperty(id: string | number): Promise<CBFProperty> {
  const res = await fetch(`${BASE_URL}/properties/${id}`, { headers: headers() });
  if (!res.ok) throw new Error("Property not found");
  const data = await res.json();
  return data.data;
}

export interface LeadSubmission {
  nombre_completo: string;
  email: string;
  telefono: string;
  tipo_operacion: "compra" | "renta";
  tipo_propiedad: string;
  num_habitaciones?: string;
  num_banos?: string;
  num_estacionamientos?: string;
  metros_cuadrados_min?: string;
  metros_cuadrados_max?: string;
  estados_deseados: string[];
  ciudades_deseadas?: string[];
  zonas_especificas?: string;
  estilo_vida_descripcion: string;
  presupuesto_min: string;
  presupuesto_max: string;
  metodo_pago: string[];
  tiene_precalificacion_crediticia?: boolean;
  institucion_crediticia?: string;
  uso_destino: "vivienda_propia" | "inversion" | "negocio" | "vacacional" | "otro";
  detalles_uso?: string;
  documentos_disponibles?: string[];
  documentos_urls?: Record<string, string>;
}

export async function submitLead(lead: LeadSubmission): Promise<{ success: boolean; data: any }> {
  const res = await fetch(`${BASE_URL}/leads`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(lead),
  });
  if (!res.ok) {
    const errorJson = await res.json().catch(() => ({}));
    throw new Error(errorJson.error || "Error al enviar la solicitud");
  }
  return res.json();
}
