import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Maximize2, Minimize2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const CLINIC_LOGO = "/manus-storage/clinic-logo_ea04673f.png";

export default function Totem() {
  const [loading, setLoading] = useState(false);
  const [clinicLogoBase64, setClinicLogoBase64] = useState<string>("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const printWindowRef = useRef<Window | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const createTicketMutation = trpc.tickets.create.useMutation();

  // Carrega logo da clínica em base64
  useEffect(() => {
    const loadClinicLogo = async () => {
      try {
        const response = await fetch(CLINIC_LOGO);
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(",")[1];
          setClinicLogoBase64(base64);
        };
        reader.readAsDataURL(blob);
      } catch (error) {
        console.warn("Não foi possível carregar logo da clínica");
      }
    };

    loadClinicLogo();

    // Listener para ESC sair do fullscreen
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        exitFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    // Cleanup
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (loadingTimeoutRef.current) clearTimeout(loadingTimeoutRef.current);
      if (printWindowRef.current && !printWindowRef.current.closed) {
        printWindowRef.current.close();
      }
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

  const printReceipt = (displayNumber: string, date: string, time: string) => {
    if (!clinicLogoBase64) {
      toast.error("Logo da clínica não carregada");
      setLoading(false);
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          html, body {
            width: 80mm;
            margin: 0;
            padding: 0;
          }
          .container {
            width: 80mm;
            padding: 2mm 3mm;
            text-align: center;
            font-family: Arial, sans-serif;
          }
          img {
            max-width: 70mm;
            height: auto;
            margin: 3mm 0;
          }
          .separator {
            border-top: 1px dashed #000;
            margin: 3mm 0;
          }
          .ticket-number {
            font-size: 48px;
            font-weight: bold;
            margin: 5mm 0;
          }
          .date-time {
            font-size: 16px;
            margin: 2mm 0;
          }
          .message {
            font-size: 20px;
            font-weight: bold;
            margin: 5px 0 0 0;
            line-height: 1.2;
            margin-bottom: 0;
          }
          @media print {
            html, body {
              margin: 0;
              padding: 0;
              height: auto;
              overflow: hidden;
            }
            .container {
              padding: 2mm 3mm;
              margin: 0;
              page-break-after: avoid;
            }
            @page {
              margin: 0;
              size: 80mm auto;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <img src="data:image/png;base64,${clinicLogoBase64}" alt="Clínica" />
          <div class="separator"></div>
          <div class="ticket-number">${displayNumber}</div>
          <div class="separator"></div>
          <div class="date-time">${date}</div>
          <div class="date-time">${time}</div>
          <div class="separator"></div>
          <div class="message">Aguarde ser chamado</div>
        </div>
      </body>
      </html>
    `;

    try {
      // Limpa timeout anterior
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }

      // Fecha janela anterior se existir
      if (printWindowRef.current && !printWindowRef.current.closed) {
        printWindowRef.current.close();
      }

      // Abre nova janela com o conteúdo
      printWindowRef.current = window.open("", "", "width=400,height=600");
      if (printWindowRef.current) {
        printWindowRef.current.document.write(htmlContent);
        printWindowRef.current.document.close();

        // Aguarda o carregamento e imprime
        const printWindow = printWindowRef.current;
        printWindow.onload = () => {
          printWindow.print();
        };

        // Timeout máximo de 5 segundos - após isso, garante que saia do loading
        loadingTimeoutRef.current = setTimeout(() => {
          try {
            if (printWindow && !printWindow.closed) {
              printWindow.close();
            }
          } catch (e) {
            // Ignora erros ao fechar
          }
          setLoading(false);
        }, 5000);

        // Monitora quando o usuário fecha a caixa de diálogo de impressão
        let printDialogClosed = false;
        const checkPrintDialog = setInterval(() => {
          try {
            // Se a janela foi fechada ou se o usuário saiu do print dialog
            if (!printWindow || printWindow.closed) {
              if (!printDialogClosed) {
                printDialogClosed = true;
                clearInterval(checkPrintDialog);
                if (loadingTimeoutRef.current) {
                  clearTimeout(loadingTimeoutRef.current);
                }
                setLoading(false);
                
                // Re-entra em fullscreen após impressão
                if (isFullscreen && containerRef.current) {
                  // Primeiro delay para garantir que o print dialog fechou
                  setTimeout(async () => {
                    try {
                      // Verifica se ainda está em fullscreen
                      const currentFullscreen = !!document.fullscreenElement || !!(document as any).webkitFullscreenElement;
                      
                      // Se saiu do fullscreen, re-entra
                      if (!currentFullscreen) {
                        if (containerRef.current?.requestFullscreen) {
                          await containerRef.current.requestFullscreen();
                        } else if ((containerRef.current as any)?.webkitRequestFullscreen) {
                          await (containerRef.current as any).webkitRequestFullscreen();
                        }
                      }
                    } catch (err) {
                      console.warn('Erro ao re-entrar em fullscreen:', err);
                      // Tenta novamente após 500ms
                      setTimeout(async () => {
                        try {
                          if (containerRef.current?.requestFullscreen) {
                            await containerRef.current.requestFullscreen();
                          } else if ((containerRef.current as any)?.webkitRequestFullscreen) {
                            await (containerRef.current as any).webkitRequestFullscreen();
                          }
                        } catch (err2) {
                          console.warn('Segundo erro ao re-entrar em fullscreen:', err2);
                        }
                      }, 500);
                    }
                  }, 1000);
                }
              }
            }
          } catch (e) {
            // Ignora erros
            clearInterval(checkPrintDialog);
            setLoading(false);
          }
        }, 200);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error("Erro ao imprimir:", error);
      setLoading(false);
    }
  };

  const handleCreateTicket = async (type: "normal" | "preferential") => {
    // Se já está carregando, não faz nada
    if (loading) return;

    setLoading(true);
    try {
      const ticket = await createTicketMutation.mutateAsync({ type });

      if (ticket) {
        const displayNumber =
          ticket.displayNumber ||
          `${type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`;
        const now = new Date();
        const date = now.toLocaleDateString("pt-BR");
        const time = now.toLocaleTimeString("pt-BR");

        toast.success(`Senha ${displayNumber} gerada!`);

        // Imprime o recibo
        printReceipt(displayNumber, date, time);
      } else {
        setLoading(false);
      }
    } catch (error) {
      toast.error("Erro ao gerar senha");
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-white flex flex-col items-center justify-center p-4 relative">
      {/* Logo EcoTicket no Canto Superior Esquerdo */}
      <div className="absolute top-4 left-4">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-16 w-auto" />
      </div>

      {/* Botão de Tela Cheia */}
      <button
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg transition-colors"
        title={isFullscreen ? "Sair da tela cheia (ESC)" : "Ativar tela cheia"}
      >
        {isFullscreen ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
      </button>

      {/* Logo EcoClinic no Topo-Meio */}
      <div className="mb-8">
        <img src={CLINIC_LOGO} alt="EcoClinic" className="h-40 w-auto" />
      </div>

      <h1 className="text-7xl font-bold text-blue-600 mb-8 text-center">
        Sistema de Autoatendimento
      </h1>
      <p className="text-5xl text-gray-700 mb-24 text-center">Selecione o tipo de senha</p>

      <div className="flex gap-12 w-full max-w-6xl justify-center flex-wrap items-center">
        {/* Botão Normal */}
        <Button
          onClick={() => handleCreateTicket("normal")}
          disabled={loading}
          className="w-96 h-96 text-5xl bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-2xl transform hover:scale-105 transition-transform"
        >
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-20 h-20 animate-spin" />
              <span>Processando...</span>
            </div>
          ) : (
            "NORMAL"
          )}
        </Button>

        {/* Botão Preferencial */}
        <Button
          onClick={() => handleCreateTicket("preferential")}
          disabled={loading}
          className="w-96 h-96 text-5xl bg-green-600 hover:bg-green-700 text-white rounded-2xl shadow-2xl transform hover:scale-105 transition-transform"
        >
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-20 h-20 animate-spin" />
              <span>Processando...</span>
            </div>
          ) : (
            "PREFERENCIAL"
          )}
        </Button>
      </div>
    </div>
  );
}
