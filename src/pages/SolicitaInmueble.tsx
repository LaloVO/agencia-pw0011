import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import FormularioMultiStep from "@/components/home/FormularioMultiStep";

const SolicitaInmueble = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <Layout>
      <main className="min-h-screen bg-[#0a0a0a] text-white pt-24 pb-16">
        <section className="text-center px-6 mb-12">
          <p className="text-xs uppercase tracking-[0.3em] text-[#e0a929] mb-3 font-medium">
            {t('solicita.title_badge', 'Asesoría Boutique')}
          </p>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
            {t('solicita.title_prefix', 'Solicita tu')}{" "}
            <span className="text-[#e0a929]">{t('solicita.title_span', 'Inmueble Ideal')}</span>
          </h1>
          <p className="text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
            {t('solicita.description', 'Completa tu perfil en 6 pasos. Nuestro asesor analizará tu expediente personalmente y te contactará con las mejores opciones.')}
          </p>
        </section>

        {/* Formulario */}
        <section className="px-4">
          <FormularioMultiStep onSubmitComplete={() => navigate("/")} />
        </section>
      </main>
    </Layout>
  );
};

export default SolicitaInmueble;
