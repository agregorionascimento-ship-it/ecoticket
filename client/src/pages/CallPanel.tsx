import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Maximize2, Minimize2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const CLINIC_LOGO = "/manus-storage/clinic-logo_ea04673f.png";

// Função para gerar som de bip
const playBipSound = () => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Configurar som: frequência 800Hz, duração 300ms
    oscillator.frequency.value = 800;
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  } catch (error) {
    console.log("Áudio não disponível:", error);
  }
};

export default function CallPanel() {
  const [currentTicket, setCurrentTicket] = useState<any>(null);
  const [calledTickets, setCalledTickets] = useState<any[]>([]);
  const [recalledTickets, setRecalledTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHighlighting, setIsHighlighting] = useState(false);
  const [previousTicketId, setPreviousTicketId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const getCurrentTicketQuery = trpc.tickets.getCurrent.useQuery(undefined, {
    refetchInterval: 3000,
  });
  const getCalledTicketsQuery = trpc.tickets.getCalled.useQuery(undefined, {
    refetchInterval: 3000,
  });
  const getRecalledTicketsQuery = trpc.tickets.getRecalled.useQuery(undefined, {
    refetchInterval: 3000,
  });

  useEffect(() => {
    if (getCurrentTicketQuery.data !== undefined && getCalledTicketsQuery.data !== undefined && getRecalledTicketsQuery.data !== undefined) {
      const newTicket = getCurrentTicketQuery.data;
      
      // Se há uma nova senha chamada (mudou de ticket)
      if (newTicket && newTicket.id !== previousTicketId) {
        playBipSound();
        setIsHighlighting(true);
        setPreviousTicketId(newTicket.id);
        
        // Remover destaque após 3 segundos
        setTimeout(() => {
          setIsHighlighting(false);
        }, 3000);
      }
      
      setCurrentTicket(newTicket);
      setCalledTickets(getCalledTicketsQuery.data || []);
      setRecalledTickets(getRecalledTicketsQuery.data || []);
      setLoading(false);
    }
  }, [getCurrentTicketQuery.data, getCalledTicketsQuery.data, getRecalledTicketsQuery.data, previousTicketId]);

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
      {/* Estilos para animação de pulse */}
      <style>{`
        @keyframes pulse-highlight {
          0%, 100% {
            background: linear-gradient(to bottom right, #3b82f6, #2563eb);
          }
          50% {
            background: linear-gradient(to bottom right, #10b981, #059669);
          }
        }
        
        .pulse-highlight {
          animation: pulse-highlight 1s ease-in-out infinite;
        }
      `}</style>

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
        {/* Senha Atual - Ocupando 4 colunas (aumentado) */}
        <div className="lg:col-span-4">
          <Card className={`text-white p-16 rounded-2xl shadow-2xl flex flex-col justify-center items-center transition-all duration-300 ${
            isHighlighting 
              ? "pulse-highlight" 
              : "bg-gradient-to-br from-blue-500 to-blue-600"
          }`}>
            {currentTicket ? (
              <>
                <p className="text-3xl mb-6 opacity-90">Chamando</p>
                <h2 className="text-9xl font-bold mb-10">{currentTicket.displayNumber}</h2>
                <div className="text-5xl mb-8 font-bold">
                  Guichê {currentTicket.counterNumber}
                </div>
                <p className="text-2xl text-gray-200">Atendente: <span className="font-semibold">{currentTicket.attendantName}</span></p>
              </>
            ) : (
              <p className="text-5xl font-semibold">Aguardando...</p>
            )}
          </Card>
        </div>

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
