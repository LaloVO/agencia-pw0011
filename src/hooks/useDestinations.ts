import { useMemo } from "react";
import { useProperties } from "./useProperties";

// Static country image map
const COUNTRY_IMAGES: Record<string, string> = {
  "Mexico": "https://lh3.googleusercontent.com/aida-public/AB6AXuDCLrGRC0I0iHzRNP69u1gPne7k13RKAnKSI6R29lNoMD3_x_hXaVd14HXzcqojIubEYUr8I-03iZlHRqAvR07MNvDOQbas-MTK6N71z_cetwk_mITJ9ahI3tSWQK-0AVN9FB3OWczssLuAItZw75yKZnSFjjqFn-9mdVKRyJEk9UyKC5Is3az_eUkmSrNZQATp59F-LN24cHblcOBLsS6jm6vjf1uhci1_CS7Yh7lpmjkiudejcNAd9XUn_YIVNLgeYdMOZe7BHlI",
  "United States": "https://lh3.googleusercontent.com/aida-public/AB6AXuCTZ0FmB0qO9yZlDsZawaUftpG_EKDSW7LvED_U7GgOuyPau4XxCVqMBy9wDaxLN1jJ-SX5LepWGLDr0bJImqwJsxmO3FscvXtImrsSUkRBjccSHgNZN9wRe_MZuw7BO2AqwjnG3Q01Z8lq3D7K9qDMBiRTT-mFGhvojmkqcYsUu_EESxclV2w7znJaHnQTYqXnMdnUAarSXhF13pBZirAjn9UKHG51t3IsBs5MJPcriBqi0tLeBFWvj17bNEEe-MHK896pLI1lakU",
  "Dominican Republic": "https://lh3.googleusercontent.com/aida-public/AB6AXuCd73lA9z-__9upfxv0lYpkfDh_iVJ6jmjHvMEx6LqQ3zlPxJqVXxNVFrUjetr6lCVPHv0ahrmFngrFbcP3XIpj7Rz_CZ54M1fCDutN6sv30DECtMd7EjtZK0kZnbCZo1QVMb0ivh1wkgxRB7Uah0iajcykiKIijRei1w7bmz9zE8Eq25838jK5339TJnpK7cM8zLEGBRsMnYmM2Jo7AOBymnuBRYlt4kpG8-F7Y19WmrGFsefmtfjFc1zr1KUBMwookmzsgVv8JXU",
};

const COUNTRY_REGIONS: Record<string, string> = {
  "Mexico": "Latin America",
  "United States": "North America",
  "Dominican Republic": "Caribbean",
};

// Known US states — used to distinguish US from MX/DR
const US_STATES = new Set([
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut",
  "Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa",
  "Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan",
  "Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire",
  "New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio",
  "Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota",
  "Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia",
  "Wisconsin","Wyoming",
]);

// Known Dominican Republic provinces
const DR_PROVINCES = new Set([
  "La Altagracia","Distrito Nacional","La Romana","Santiago","San Pedro de Macorís",
  "Puerto Plata","La Vega","San Cristóbal","Espaillat","Duarte","Azua",
  "Barahona","Dajabón","Elías Piña","El Seibo","Hato Mayor","Hermanas Mirabal",
  "Independencia","María Trinidad Sánchez","Monseñor Nouel","Monte Cristi",
  "Monte Plata","Pedernales","Peravia","Samaná","Sánchez Ramírez","San José de Ocoa",
  "San Juan","Santiago Rodríguez","Santo Domingo","Valverde",
]);

function resolveCountry(stateName: string, paisNombre: string | null): string {
  if (paisNombre) return paisNombre;
  if (US_STATES.has(stateName)) return "United States";
  if (DR_PROVINCES.has(stateName)) return "Dominican Republic";
  return "Mexico";
}

export interface DerivedCity {
  name: string;
  slug: string;
}

export interface DerivedState {
  name: string;
  cities: DerivedCity[];
}

export interface DerivedCountry {
  name: string;
  region: string;
  image: string;
  states: DerivedState[];
}

export function useDestinations() {
  const { properties, isLoading } = useProperties({ limit: 1000 });

  const destinations = useMemo<DerivedCountry[]>(() => {
    // country → state → Set<city>
    const tree = new Map<string, Map<string, Set<string>>>();

    for (const p of properties) {
      const state = p.estado_nombre?.trim();
      const city = p.ciudad_nombre?.trim();
      if (!state) continue;

      const country = resolveCountry(state, p.pais_nombre);

      if (!tree.has(country)) tree.set(country, new Map());
      const stateMap = tree.get(country)!;
      if (!stateMap.has(state)) stateMap.set(state, new Set());
      if (city) stateMap.get(state)!.add(city);
    }

    return Array.from(tree.entries()).map(([countryName, stateMap]) => ({
      name: countryName,
      region: COUNTRY_REGIONS[countryName] ?? "America",
      image: COUNTRY_IMAGES[countryName] ?? "",
      states: Array.from(stateMap.entries()).map(([stateName, citySet]) => ({
        name: stateName,
        cities: Array.from(citySet).map((c) => ({
          name: c,
          slug: c.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-"),
        })),
      })),
    }));
  }, [properties]);

  return { destinations, isLoading };
}
