import { useState } from 'react';
import { Shield, Globe, Phone, Mail, MapPin, Info, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/authStore';

export function DataPolicyModal() {
  const { setUser } = useAuthStore();
  const [submitting, setSubmitting] = useState(false);

  const handleAccept = async () => {
    setSubmitting(true);
    try {
      const { user } = await authService.acceptDataPolicy();
      setUser(user);
      toast.success('Política de tratamiento de datos aceptada.');
    } catch {
      toast.error('No se pudo registrar la aceptación. Intenta de nuevo.');
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 bg-[hsl(var(--primary))] text-white">
          <Shield className="w-6 h-6 shrink-0" />
          <h2 className="text-lg font-semibold">Autorización de tratamiento de datos</h2>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-sm text-gray-700 leading-relaxed">
          <p>
            Dando cumplimiento a las disposiciones de la <strong>ley 1581 de 2012, al decreto 1377 de 2013</strong> y
            demás normas que lo sustituyan o modifiquen, por la cual se dictan normas generales para la protección de
            datos personales y teniendo en cuenta que dicha ley tiene por objeto desarrollar el derecho constitucional
            que tienen las personas a conocer, actualizar y rectificar la información que se haya recogido sobre ellas
            en bases de datos o archivos, la <strong>E.S.E HOSPITAL UNIVERSITARIO DE SANTANDER</strong> hace entrega
            del presente documento con el objetivo que nos sea autorizado el tratamiento de la información aquí
            depositada, en los siguientes términos:
          </p>

          <ul className="list-disc pl-5 space-y-3">
            <li>
              Por medio de la presente declaro expresamente que actuando en nombre propio autorizo y acepto que la{' '}
              <strong>E.S.E HOSPITAL UNIVERSITARIO DE SANTANDER</strong> trate mis datos públicos, privados,
              semiprivados o sensibles, derivados o con ocasión de la relación laboral y/o Docencia y Servicio
              (Docentes y Estudiantes) que tuve, tuviere o llegare a tener con la institución, de conformidad con lo
              previsto en la Ley 1581 de 2012, y en la Política de Tratamiento de Datos Personales de la{' '}
              <strong>E.S.E HOSPITAL UNIVERSITARIO DE SANTANDER</strong>, la cual podrá ser consultada en el sitio
              web{' '}
              <a
                href="https://www.hus.gov.co"
                target="_blank"
                rel="noreferrer"
                className="text-[hsl(var(--primary))] underline"
              >
                www.hus.gov.co
              </a>
            </li>
            <li>
              De igual forma, declaro que me han sido informados y conozco los derechos que el ordenamiento legal y
              la jurisprudencia, conceden al titular de los datos personales y que incluyen entre otras prerrogativas
              las que a continuación se relacionan: (1) Conocer, actualizar y rectificar datos personales frente a
              los responsables o encargados del tratamiento. Este derecho se podrá ejercer, entre otros frente a
              datos parciales, inexactos, incompletos, fraccionados, que induzcan a error, o aquellos cuyo
              tratamiento esté expresamente prohibido o no haya sido autorizado; (2) solicitar prueba de la
              autorización otorgada al responsable del tratamiento salvo cuando expresamente se exceptúe como
              requisito para el tratamiento; (3) ser informado por el responsable del tratamiento o el encargado del
              tratamiento, previa solicitud, respecto del uso que le ha dado a mis datos personales; (4) presentar
              ante la Superintendencia de Industria y Comercio quejas por infracciones al régimen de protección de
              datos personales; (5) revocar la autorización y/o solicitar la supresión del dato personal cuando en el
              tratamiento no se respeten los principios, derechos y garantías constitucionales y legales, (6) acceder
              en forma gratuita a mis datos personales que hayan sido objeto de Tratamiento.
            </li>
          </ul>

          <p>
            Finalmente, manifiesto conocer que en los casos en que requiera ejercer los derechos anteriormente
            mencionados, la solicitud respectiva podrá ser elevada a través de los mecanismos dispuestos para tal fin
            por el <strong>E.S.E HOSPITAL UNIVERSITARIO DE SANTANDER</strong> que corresponden a los siguientes:
          </p>

          {/* Contact grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <ContactItem
              icon={<Globe className="w-5 h-5 text-white" />}
              bg="bg-blue-500"
              label="Página Web"
              value="www.hus.gov.co"
            />
            <ContactItem
              icon={<Phone className="w-5 h-5 text-white" />}
              bg="bg-green-500"
              label="Teléfono"
              value="(607) 6910030 Ext. 480 - 364"
            />
            <ContactItem
              icon={<Mail className="w-5 h-5 text-white" />}
              bg="bg-cyan-500"
              label="Correo Electrónico"
              value="talentohumano@hus.gov.co"
            />
            <ContactItem
              icon={<MapPin className="w-5 h-5 text-white" />}
              bg="bg-orange-500"
              label="Dirección"
              value="Carrera 33 #28-82 Ventanilla Única - Bucaramanga"
            />
          </div>

          {/* Important banner */}
          <div className="flex items-start gap-3 px-4 py-3 bg-cyan-600 text-white rounded-lg mt-4">
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-sm">
              <strong>Importante:</strong> Al aceptar estas políticas, confirma que ha leído y comprendido los
              términos de autorización de tratamiento de datos.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end items-center px-6 py-4 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={handleAccept}
            disabled={submitting}
            className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Acepto las Políticas
          </button>
        </div>
      </div>
    </div>
  );
}

function ContactItem({
  icon,
  bg,
  label,
  value,
}: {
  icon: React.ReactNode;
  bg: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${bg}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        <p className="text-xs text-gray-600 truncate">{value}</p>
      </div>
    </div>
  );
}
