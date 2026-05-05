import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { Ticket, BarChart3, Settings, Users } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";

export default function Home() {
  const [, navigate] = useLocation();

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
    {
      icon: Users,
      title: "Dashboard",
      description: "Ver estatisticas de atendimentos",
      path: "/dashboard",
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50">
      <div className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-12" />
            <h1 className="text-3xl font-bold text-blue-600">EcoTicket</h1>
          </div>
          <p className="text-gray-600">Sistema de Autoatendimento de Senhas</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">Bem-vindo ao EcoTicket</h2>
          <p className="text-xl text-gray-600">Sistema moderno e minimalista para gerenciamento de filas em clinicas</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.path}
                className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all cursor-pointer overflow-hidden"
                onClick={() => navigate(feature.path)}
              >
                <div className={`${feature.color} h-24 flex items-center justify-center`}>
                  <Icon size={48} className="text-white" />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{feature.description}</p>
                  <Button className={`w-full ${feature.color} hover:opacity-90 text-white`}>
                    Acessar
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-4xl mb-4">🎫</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Senhas Inteligentes</h3>
            <p className="text-gray-600">Sistema de filas com senhas normais e preferenciais para melhor controle de atendimento.</p>
          </Card>

          <Card className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Dashboard Completo</h3>
            <p className="text-gray-600">Acompanhe estatisticas em tempo real de atendimentos, guiches e atendentes.</p>
          </Card>

          <Card className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-4xl mb-4">🖨️</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Impressao Termica</h3>
            <p className="text-gray-600">Integrado com impressora termica Epson Elgin i9 para comprovantes profissionais.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
