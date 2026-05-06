import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const CLINIC_LOGO = "/manus-storage/clinic-logo_ea04673f.png";

export default function Totem() {
  const [loading, setLoading] = useState(false);
  const [clinicLogoBase64, setClinicLogoBase64] = useState<string>("");
  const printWindowRef = useRef<Window | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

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

    // Cleanup
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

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
            font-size: 32px;
            font-weight: bold;
            margin: 5mm 0;
          }
          .date-time {
            font-size: 12px;
            margin: 2mm 0;
          }
          .message {
            font-size: 16px;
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
      // Limpa timeouts e intervals anteriores
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);

      // Abre nova janela com o conteúdo
      printWindowRef.current = window.open("", "", "width=400,height=600");
      if (printWindowRef.current) {
        printWindowRef.current.document.write(htmlContent);
        printWindowRef.current.document.close();

        // Aguarda o carregamento e imprime
        let printTriggered = false;
        printWindowRef.current.onload = () => {
          if (!printTriggered) {
            printTriggered = true;
            printWindowRef.current?.print();
          }
        };

        // Timeout para garantir que saia do estado de carregamento
        timeoutRef.current = setTimeout(() => {
          if (printWindowRef.current && !printWindowRef.current.closed) {
            printWindowRef.current.close();
          }
          setLoading(false);
        }, 3000);

        // Monitora fechamento da janela
        intervalRef.current = setInterval(() => {
          if (printWindowRef.current?.closed) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            setLoading(false);
          }
        }, 100);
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
    <div className="min-h-screen bg-white flex items-center justify-between p-8">
      {/* Logo EcoClinic no Meio-Esquerda */}
      <div className="flex-1 flex justify-center">
        <img src={CLINIC_LOGO} alt="EcoClinic" className="h-80 w-auto" />
      </div>

      {/* Botões no Centro */}
      <div className="flex-1 flex flex-col items-center justify-center gap-12">
        <h1 className="text-6xl font-bold text-blue-600 mb-8 text-center">
          Selecione o tipo de senha
        </h1>

        <div className="flex flex-col gap-12 w-full max-w-2xl">
          {/* Botão Normal */}
          <Button
            onClick={() => handleCreateTicket("normal")}
            disabled={loading}
            className="w-full h-80 text-5xl bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-2xl transform hover:scale-105 transition-transform"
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
            className="w-full h-80 text-5xl bg-green-600 hover:bg-green-700 text-white rounded-2xl shadow-2xl transform hover:scale-105 transition-transform"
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

      {/* Logo EcoTicket no Lado Direito */}
      <div className="flex-1 flex justify-center">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-80 w-auto" />
      </div>
    </div>
  );
}
