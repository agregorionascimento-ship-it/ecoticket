import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Maximize2, Minimize2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";

export default function CallPanel() {
  const [currentTicket, setCurrentTicket] = useState<any>(null);
  const [waitingTickets, setWaitingTickets] = useState<any[]>([]);
  const [calledTickets, setCalledTickets] = useState<any[]>([]);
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

  useEffect(() => {
    if (getCurrentTicketQuery.data !== undefined && getWaitingTicketsQuery.data !== undefined && getCalledTicketsQuery.data !== undefined) {
      setCurrentTicket(getCurrentTicketQuery.data);
      setWaitingTickets(getWaitingTicketsQuery.data || []);
      setCalledTickets(getCalledTicketsQuery.data || []);
      setLoading(false);
    }
  }, [getCurrentTicketQuery.data, getWaitingTicketsQuery.data, getCalledTicketsQuery.data]);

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
      {/* Botão de Tela Cheia */}
      <button
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg transition-colors z-50"
        title={isFullscreen ? "Sair da tela cheia (ESC)" : "Ativar tela cheia"}
      >
        {isFullscreen ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
      </button>

      <div className="text-center mb-8">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-16 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-blue-600">Painel de Chamada</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {/* Senha Atual - Ocupando 2 colunas */}
        <div className="lg:col-span-2">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-12 rounded-2xl shadow-2xl h-full flex flex-col justify-center items-center">
            {currentTicket ? (
              <>
                <p className="text-2xl mb-4 opacity-90">Chamando</p>
                <h2 className="text-9xl font-bold mb-6">{currentTicket.displayNumber}</h2>
                <div className="text-2xl mb-4">
                  <Badge className="bg-white text-blue-600 px-6 py-3 text-xl">
                    Guichê {currentTicket.counterNumber}
                  </Badge>
                </div>
                <p className="text-3xl font-semibold">Atendente: {currentTicket.attendantName}</p>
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
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {waitingTickets.slice(0, 3).map((ticket, index) => (
                <div key={ticket.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border-l-4 border-green-500">
                  <div>
                    <p className="text-sm text-gray-600">Posição {index + 1}</p>
                    <p className="text-3xl font-bold text-green-600">{ticket.displayNumber}</p>
                  </div>
                  <Badge className="bg-green-500 text-white px-4 py-2 text-lg">
                    {ticket.type === "normal" ? "Normal" : "Preferencial"}
                  </Badge>
                </div>
              ))}
              {waitingTickets.length === 0 && (
                <p className="text-center text-gray-500 py-8">Nenhuma senha aguardando</p>
              )}
            </div>
          </Card>
        </div>

        {/* Senhas Já Chamadas */}
        <div className="lg:col-span-4">
          <Card className="bg-white p-8 rounded-2xl shadow-lg">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Senhas Já Chamadas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 max-h-48 overflow-y-auto">
              {calledTickets.slice(0, 12).map((ticket) => (
                <div key={ticket.id} className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-300">
                  <p className="text-sm text-gray-600 mb-2">Chamada</p>
                  <p className="text-2xl font-bold text-orange-600">{ticket.displayNumber}</p>
                  <Badge className="bg-orange-500 text-white px-2 py-1 text-xs mt-2">
                    Guichê {ticket.counterNumber}
                  </Badge>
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
