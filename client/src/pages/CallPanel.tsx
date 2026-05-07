import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Maximize2, Minimize2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const CLINIC_LOGO = "/manus-storage/clinic-logo_ea04673f.png";

export default function CallPanel() {
  const [currentTicket, setCurrentTicket] = useState<any>(null);
  const [waitingTickets, setWaitingTickets] = useState<any[]>([]);
  const [calledTickets, setCalledTickets] = useState<any[]>([]);
  const [recalledTickets, setRecalledTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const getCurrentTicketQuery = trpc.tickets.getCurrent.useQuery(undefined, {
    refetchInterval: 3000,
  });
  const getWaitingTicketsQuery = trpc.tickets.getWaiting.useQuery(undefined, {
    refetchInterval: 3000,
  });
  const getCalledTicketsQuery = trpc.tickets.getCalled.useQuery(undefined, {
    refetchInterval: 3000,
  });
  const getRecalledTicketsQuery = trpc.tickets.getRecalled.useQuery(undefined, {
    refetchInterval: 3000,
  });

  useEffect(() => {
    if (getCurrentTicketQuery.data !== undefined && getWaitingTicketsQuery.data !== undefined && getCalledTicketsQuery.data !== undefined && getRecalledTicketsQuery.data !== undefined) {
      setCurrentTicket(getCurrentTicketQuery.data);
      setWaitingTickets(getWaitingTicketsQuery.data || []);
      setCalledTickets(getCalledTicketsQuery.data || []);
      setRecalledTickets(getRecalledTicketsQuery.data || []);
      setLoading(false);
    }
  }, [getCurrentTicketQuery.data, getWaitingTicketsQuery.data, getCalledTicketsQuery.data, getRecalledTicketsQuery.data]);

  // Listener para ESC sair do fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        exitFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen]);

  // Monitora mudanças de fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement || !!(document as any).webkitFullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!isFullscreen && containerRef.current) {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
          setIsFullscreen(true);
        } else if ((containerRef.current as any).webkitRequestFullscreen) {
          await (containerRef.current as any).webkitRequestFullscreen();
          setIsFullscreen(true);
        }
      } else {
        exitFullscreen();
      }
    } catch (error) {
      console.error("Erro ao ativar tela cheia:", error);
    }
  };

  const exitFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if ((document as any).webkitFullscreenElement) {
      (document as any).webkitExitFullscreen();
    }
    setIsFullscreen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 p-8 relative">
      {/* Logo EcoTicket no Canto Superior Esquerdo */}
      <div className="absolute top-4 left-4">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-12 w-auto" />
      </div>

      {/* Botão de Tela Cheia */}
      <button
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg transition-colors z-50"
        title={isFullscreen ? "Sair da tela cheia (ESC)" : "Ativar tela cheia"}
      >
        {isFullscreen ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
      </button>

      {/* Logo EcoClinic no Centro */}
      <div className="text-center mb-8">
        <img src={CLINIC_LOGO} alt="EcoClinic" className="h-24 mx-auto" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {/* Senha Atual - Ocupando 2 colunas */}
        <div className="lg:col-span-2">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-12 rounded-2xl shadow-2xl h-full flex flex-col justify-center items-center">
            {currentTicket ? (
              <>
                <p className="text-2xl mb-4 opacity-90">Chamando</p>
                <h2 className="text-9xl font-bold mb-8">{currentTicket.displayNumber}</h2>
                <div className="text-4xl mb-6 font-bold">
                  Guichê {currentTicket.counterNumber}
                </div>
                <p className="text-lg text-gray-200">Atendente: <span className="font-semibold">{currentTicket.attendantName}</span></p>
              </>
            ) : (
              <p className="text-4xl font-semibold">Aguardando...</p>
            )}
          </Card>
        </div>

        {/* Próximas Senhas */}
        <div className="lg:col-span-2">
          <Card className="bg-white p-8 rounded-2xl shadow-lg h-full">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Próximas Senhas</h3>
            <div className="space-y-3" style={{ maxHeight: "calc(5 * 100px)" }}>
              {waitingTickets.slice(0, 5).map((ticket, index) => {
                // Cores fortes para primeira e segunda senha
                let bgClass = "bg-gray-50 border-l-4 border-gray-400";
                let textClass = "text-gray-600";
                let numberClass = "text-gray-700";

                if (index === 0) {
                  bgClass = "bg-gradient-to-r from-blue-100 to-blue-200 border-l-4 border-blue-600";
                  textClass = "text-blue-700";
                  numberClass = "text-blue-700 font-bold";
                } else if (index === 1) {
                  bgClass = "bg-gradient-to-r from-green-100 to-green-200 border-l-4 border-green-600";
                  textClass = "text-green-700";
                  numberClass = "text-green-700 font-bold";
                }

                return (
                  <div key={ticket.id} className={`flex items-center justify-between p-3 ${bgClass} rounded-lg`}>
                    <div>
                      <p className={`text-xs ${textClass} opacity-70`}>Próxima em {index}</p>
                      <p className={`text-3xl font-bold ${numberClass}`}>{ticket.displayNumber}</p>
                    </div>
                    <Badge className={index === 0 ? "bg-blue-600 text-white" : index === 1 ? "bg-green-600 text-white" : "bg-gray-400 text-white"}>
                      {ticket.type === "normal" ? "Normal" : "Preferencial"}
                    </Badge>
                  </div>
                );
              })}
              {waitingTickets.length === 0 && (
                <p className="text-center text-gray-500 py-8">Nenhuma senha aguardando</p>
              )}
            </div>
          </Card>
        </div>

        {/* Senhas Rechamadas */}
        {recalledTickets.length > 0 && (
          <div className="lg:col-span-4">
            <Card className="bg-white p-8 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Senhas Rechamadas</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-8 gap-3" style={{ maxHeight: "calc(4 * 120px)", overflow: "hidden" }}>
                {recalledTickets.slice(0, 8).map((ticket) => (
                  <div key={`${ticket.id}-${ticket.calledAt}`} className="flex flex-col items-center justify-center p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-300">
                    <p className="text-xs text-gray-600 mb-1">Rechamada</p>
                    <p className="text-xl font-bold text-purple-600">{ticket.displayNumber}</p>
                    <Badge className="bg-purple-500 text-white px-2 py-1 text-xs mt-2 mb-1">
                      Guichê {ticket.counterNumber}
                    </Badge>
                    <p className="text-xs text-gray-700 text-center">{ticket.attendantName}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Senhas Já Chamadas */}
        <div className="lg:col-span-4">
          <Card className="bg-white p-8 rounded-2xl shadow-lg">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Senhas Já Chamadas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-8 gap-3" style={{ maxHeight: "calc(8 * 120px)", overflow: "hidden" }}>
              {calledTickets.slice(0, 8).map((ticket) => (
                <div key={ticket.id} className="flex flex-col items-center justify-center p-3 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-300">
                  <p className="text-xs text-gray-600 mb-1">Chamada</p>
                  <p className="text-xl font-bold text-orange-600">{ticket.displayNumber}</p>
                  <Badge className="bg-orange-500 text-white px-2 py-1 text-xs mt-2 mb-1">
                    Guichê {ticket.counterNumber}
                  </Badge>
                  <p className="text-xs text-gray-700 text-center">{ticket.attendantName}</p>
                </div>
              ))}
              {calledTickets.length === 0 && (
                <p className="col-span-full text-center text-gray-500 py-8">Nenhuma senha chamada</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
