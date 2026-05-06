import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Ticket, BarChart3, Settings } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const CLINIC_LOGO = "/manus-storage/clinic-logo_ea04673f.png";

export default function Home() {
  const openInNewWindow = (path: string) => {
    window.open(path, "_blank", "width=1400,height=900,menubar=no,toolbar=no,location=no");
  };

  const features = [
    {
      icon: Ticket,
      title: "Totem",
      description: "Gerar senhas de atendimento",
      path: "/totem",
      color: "bg-blue-500",
    },
    {
      icon: BarChart3,
      title: "Painel de Chamada",
      description: "Exibir senhas em tempo real",
      path: "/painel-chamada",
      color: "bg-green-500",
    },
    {
      icon: Settings,
      title: "Administracao",
      description: "Gerenciar guiches e atendentes",
      path: "/admin",
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-12" />
            <h1 className="text-3xl font-bold text-blue-600">EcoTicket</h1>
          </div>
          <p className="text-gray-600">Sistema de Autoatendimento de Senhas</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-8 py-16">
        <div className="flex items-center justify-between gap-16 max-w-6xl w-full">
          {/* Logo EcoClinic no Meio */}
          <div className="flex-1 flex justify-center">
            <img src={CLINIC_LOGO} alt="EcoClinic" className="h-64 w-auto" />
          </div>

          {/* Cards de Funcionalidades */}
          <div className="flex-1 grid grid-cols-1 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.path}
                  className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all cursor-pointer overflow-hidden border border-gray-200"
                  onClick={() => openInNewWindow(feature.path)}
                >
                  <div className={`${feature.color} h-20 flex items-center justify-center`}>
                    <Icon size={48} className="text-white" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                    <p className="text-gray-600 text-sm mb-4">{feature.description}</p>
                    <Button className={`w-full ${feature.color} hover:opacity-90 text-white py-2 text-base`}>
                      Abrir em Nova Janela
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Logo EcoTicket no Lado Direito */}
          <div className="flex-1 flex justify-center">
            <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-64 w-auto" />
          </div>
        </div>
      </div>
    </div>
  );
}
