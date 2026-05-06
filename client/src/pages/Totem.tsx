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
            margin: 0;
            padding: 0;
            height: auto;
          }
          body {
            font-family: Arial, sans-serif;
            width: 80mm;
            background: white;
          }
          .container {
            width: 80mm;
            text-align: center;
            padding: 3mm 5mm;
            margin: 0;
          }
          img {
            max-width: 65mm;
            height: auto;
            margin: 0 0 5px 0;
            display: block;
          }
          .separator {
            border-top: 2px dashed #000;
            margin: 5px 0;
          }
          .ticket-number {
            font-size: 48px;
            font-weight: bold;
            margin: 8px 0;
            line-height: 1;
          }
          .date-time {
            font-size: 14px;
            margin: 2px 0;
            line-height: 1.2;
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 flex flex-col items-center justify-center p-4">
      {/* Logo EcoTicket */}
      <div className="mb-12">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-32 w-auto" />
      </div>

      <h1 className="text-7xl font-bold text-blue-600 mb-8 text-center">
        Sistema de Autoatendimento
      </h1>
      <p className="text-5xl text-gray-700 mb-24 text-center">Selecione o tipo de senha</p>

      <div className="flex gap-12 w-full max-w-6xl justify-center flex-wrap">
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
