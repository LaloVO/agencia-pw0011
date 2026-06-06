import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PropertyCard } from '@/components/property/PropertyCard';
import { Button } from '@/components/ui/button';
import { useProperties } from '@/hooks/useProperties';
import { useSiteUser } from '@/hooks/useSiteUser';

export function FeaturedProperties() {
  const { properties, isLoading } = useProperties({ limit: 6 });
  const { user } = useSiteUser();
  const whatsappNumber = user?.telefono_usuario?.replace(/\D/g, '') ?? '525555555555';

  return (
    <section className="py-16 lg:py-24 bg-card">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              Propiedades <span className="gold-gradient-text">Destacadas</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Selección curada de las mejores propiedades disponibles
            </p>
          </div>
          <Button
            variant="ghost"
            className="mt-4 md:mt-0 text-primary hover:text-primary/80"
            asChild
          >
            <Link to="/propiedades" className="flex items-center">
              Ver todas
              <ArrowRight size={18} className="ml-2" />
            </Link>
          </Button>
        </div>

        {/* Property Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {properties.map((property, index) => (
              <div
                key={property.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <PropertyCard property={property} whatsappNumber={whatsappNumber} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
