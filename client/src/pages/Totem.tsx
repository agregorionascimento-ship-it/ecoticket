import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const CLINIC_LOGO = "/manus-storage/clinic-logo_ea04673f.png";

export default function Totem() {
  const [loading, setLoading] = useState(false);
  const [lastTicket, setLastTicket] = useState<any>(null);

  const createTicketMutation = trpc.tickets.create.useMutation();

  const handleCreateTicket = async (type: "normal" | "preferential") => {
    setLoading(true);
    try {
      const ticket = await createTicketMutation.mutateAsync({ type });
      setLastTicket(ticket);

      if (ticket) {
        // Imprimir automaticamente
        await printTicketAutomatically(ticket);
        const displayNumber = ticket.displayNumber || `${type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`;
        toast.success(`Senha ${displayNumber} gerada com sucesso!`);
        
        // Redirecionar para painel de senhas após 3 segundos
        setTimeout(() => {
          window.location.href = "/call-panel";
        }, 3000);
      }
    } catch (error) {
      toast.error("Erro ao gerar senha");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const printTicketAutomatically = async (ticket: any) => {
    try {
      const displayNumber = ticket.displayNumber || `${ticket.type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`;
      const ticketType = ticket.type === "normal" ? "NORMAL" : "PREFERENCIAL";
      const now = new Date();
      const date = now.toLocaleDateString("pt-BR");
      const time = now.toLocaleTimeString("pt-BR");

      // Criar conteúdo da impressão
      const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Comprovante - ${displayNumber}</title>
          <style>
            * { margin: 0; padding: 0; }
            body { 
              font-family: 'Arial', sans-serif; 
              width: 80mm; 
              background: white;
              padding: 10px;
            }
            .container { 
              text-align: center;
              border: 2px dashed #0066CC;
              padding: 20px;
            }
            .logo { 
              width: 70mm; 
              margin: 0 auto 15px; 
            }
            .logo img { 
              max-width: 100%; 
              height: auto; 
            }
            .ticket-number { 
              font-size: 56px; 
              font-weight: bold; 
              color: #0066CC; 
              margin: 20px 0;
              letter-spacing: 5px;
            }
            .ticket-type { 
              font-size: 28px; 
              color: #FF8C42; 
              margin: 15px 0;
              font-weight: bold;
            }
            .ticket-info { 
              font-size: 16px; 
              color: #333; 
              margin: 15px 0;
              line-height: 1.8;
            }
            .footer { 
              font-size: 14px; 
              color: #00B894; 
              margin-top: 20px;
              font-weight: bold;
            }
            .divider {
              border-top: 2px dashed #0066CC;
              margin: 15px 0;
            }
            @media print {
              body { width: 80mm; }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">
              <img src="${CLINIC_LOGO}" alt="Clínica">
            </div>
            <div class="divider"></div>
            <div class="ticket-number">${displayNumber}</div>
            <div class="ticket-type">${ticketType}</div>
            <div class="divider"></div>
            <div class="ticket-info">
              <p><strong>Data:</strong> ${date}</p>
              <p><strong>Hora:</strong> ${time}</p>
            </div>
            <div class="footer">
              <p>Aguarde ser chamado</p>
              <p style="margin-top: 10px;">EcoTicket</p>
            </div>
          </div>
          <script>
            window.print();
            window.onafterprint = function() {
              window.close();
            };
          </script>
        </body>
        </html>
      `;

      // Abrir janela de impressão
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        toast.error("Não foi possível abrir a impressora");
        return;
      }

      printWindow.document.write(printContent);
      printWindow.document.close();
    } catch (error) {
      console.error("Erro ao imprimir:", error);
      toast.error("Erro ao imprimir comprovante");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 flex flex-col items-center justify-center p-4">
      {/* Logo EcoTicket */}
      <div className="mb-12">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-32 w-auto" />
      </div>

      <h1 className="text-7xl font-bold text-blue-600 mb-8 text-center">Sistema de Autoatendimento</h1>
      <p className="text-5xl text-gray-700 mb-24 text-center">Selecione o tipo de senha</p>

      <div className="flex gap-12 w-full max-w-6xl justify-center flex-wrap">
        {/* Botão Normal */}
        <Button
          onClick={() => handleCreateTicket("normal")}
          disabled={loading}
          className="h-96 w-96 text-6xl font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-3xl shadow-2xl transform transition hover:scale-105 active:scale-95 flex items-center justify-center"
        >
          {loading ? (
            <Loader2 className="animate-spin mr-4" size={80} />
          ) : (
            <span>NORMAL</span>
          )}
        </Button>

        {/* Botão Preferencial */}
        <Button
          onClick={() => handleCreateTicket("preferential")}
          disabled={loading}
          className="h-96 w-96 text-5xl font-bold bg-orange-600 hover:bg-orange-700 text-white rounded-3xl shadow-2xl transform transition hover:scale-105 active:scale-95 flex items-center justify-center"
        >
          {loading ? (
            <Loader2 className="animate-spin mr-4" size={80} />
          ) : (
            <span>PREFER.</span>
          )}
        </Button>
      </div>

      {/* Última senha gerada */}
      {lastTicket && (
        <div className="mt-24 p-16 bg-white rounded-2xl shadow-lg border-4 border-green-500">
          <p className="text-4xl text-gray-700 mb-8">Última senha gerada:</p>
          <div className="text-8xl font-bold text-blue-600">
            {lastTicket.displayNumber || `${lastTicket.type === "normal" ? "N" : "P"}${String(lastTicket.number).padStart(3, "0")}`}
          </div>
          <p className="text-4xl text-orange-600 mt-8 font-semibold">
            {lastTicket.type === "normal" ? "NORMAL" : "PREFERENCIAL"}
          </p>
        </div>
      )}
    </div>
  );
}
