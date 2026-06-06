import { Link } from 'react-router-dom';
import { MapPin, Bed, Bath, Maximize, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import type { CBFProperty } from '@/lib/cbf';

interface PropertyCardProps {
  property: CBFProperty;
  whatsappNumber?: string;
  className?: string;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);

const operationLabel = (idTipoAccion: number) =>
  idTipoAccion === 2 ? 'Renta' : 'Venta';

export function PropertyCard({ property, whatsappNumber = '525555555555', className }: PropertyCardProps) {
  const imagen = property.imagenes_propiedades?.[0]?.image_url ?? '/placeholder.svg';

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const phone = whatsappNumber.replace(/\D/g, '');
    const message = encodeURIComponent(
      `Hola, me interesa la propiedad: ${property.nombre} - ${formatPrice(property.precio)}`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  return (
    <Link
      to={`/propiedad/${property.id}`}
      className={cn(
        "group block bg-card rounded-lg overflow-hidden border border-border",
        "hover:border-primary/50 transition-all duration-300",
        "hover:shadow-gold",
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={imagen}
          alt={property.nombre}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
        />

        <Badge
          className={cn(
            "absolute top-3 left-3",
            property.id_tipo_accion === 2
              ? "bg-secondary text-secondary-foreground"
              : "bg-primary text-primary-foreground"
          )}
        >
          {operationLabel(property.id_tipo_accion)}
        </Badge>

        <button
          onClick={handleWhatsApp}
          className="absolute bottom-3 right-3 p-2 bg-green-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-green-700"
          aria-label="Contactar por WhatsApp"
        >
          <MessageCircle size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="mb-2">
          <span className="text-xl font-bold text-primary">
            {formatPrice(property.precio)}
          </span>
          {property.id_tipo_accion === 2 && (
            <span className="text-sm text-muted-foreground">/mes</span>
          )}
        </div>

        <h3 className="text-base font-semibold text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
          {property.nombre}
        </h3>

        <div className="flex items-center text-sm text-muted-foreground mb-3">
          <MapPin size={14} className="mr-1 flex-shrink-0" />
          <span className="line-clamp-1">{property.direccion}{property.colonia ? `, ${property.colonia}` : ''}</span>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground pt-3 border-t border-border">
          {property.habitaciones > 0 && (
            <div className="flex items-center gap-1">
              <Bed size={16} />
              <span>{property.habitaciones}</span>
            </div>
          )}
          {property.banios > 0 && (
            <div className="flex items-center gap-1">
              <Bath size={16} />
              <span>{property.banios}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Maximize size={16} />
            <span>{property.area} m²</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
