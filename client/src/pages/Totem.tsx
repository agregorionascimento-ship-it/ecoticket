import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { ElginPrinter } from "@/lib/elginPrinter";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const CLINIC_LOGO = "/manus-storage/clinic-logo_ea04673f.png";

export default function Totem() {
  const [loading, setLoading] = useState(false);
  const [clinicLogoBase64, setClinicLogoBase64] = useState<string>("");
  const [printData, setPrintData] = useState<any>(null);

  const createTicketMutation = trpc.tickets.create.useMutation();
  const printer = new ElginPrinter();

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
  }, []);

  // Abre diálogo de impressão quando há dados para imprimir
  useEffect(() => {
    if (printData) {
      setTimeout(() => {
        window.print();
        // Após imprimir, redireciona para painel
        setTimeout(() => {
          setPrintData(null);
          setLoading(false);
          window.location.href = "/call-panel";
        }, 1000);
      }, 500);
    }
  }, [printData]);

  const handleCreateTicket = async (type: "normal" | "preferential") => {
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

        // Prepara dados para impressão
        setPrintData({
          displayNumber,
          date,
          time,
          clinicLogo: clinicLogoBase64,
        });

        toast.success(`Senha ${displayNumber} gerada!`);
      }
    } catch (error) {
      toast.error("Erro ao gerar senha");
      console.error(error);
      setLoading(false);
    }
  };

  // Componente para impressão (oculto)
  const PrintContent = () => {
    if (!printData) return null;

    return (
      <div id="print-area">
        <style>{`
          @media print {
            * {
              margin: 0;
              padding: 0;
            }
            body {
              margin: 0;
              padding: 0;
              background: white;
            }
            #print-area {
              width: 80mm;
              margin: 0;
              padding: 0;
              font-family: Arial, sans-serif;
              text-align: center;
              background: white;
            }
            .print-container {
              width: 80mm;
              margin: 0;
              padding: 0;
              font-family: Arial, sans-serif;
              text-align: center;
              background: white;
            }
            .print-container img {
              max-width: 70mm;
              margin-bottom: 20px;
              display: block;
            }
            .print-container div {
              margin: 0;
              padding: 0;
            }
            @page {
              size: 80mm auto;
              margin: 0;
              padding: 0;
            }
          }
        `}</style>
        <div className="print-container">
          {/* Logo da Clínica */}
          {printData.clinicLogo && (
            <img
              src={`data:image/png;base64,${printData.clinicLogo}`}
              alt="Clínica"
              style={{ maxWidth: "70mm", marginBottom: "20px", display: "block" }}
            />
          )}

          {/* Separador */}
          <div style={{ borderTop: "2px dashed #000", margin: "15px 0" }}></div>

          {/* Número da Senha */}
          <div style={{ fontSize: "56px", fontWeight: "bold", margin: "20px 0" }}>
            {printData.displayNumber}
          </div>

          {/* Separador */}
          <div style={{ borderTop: "2px dashed #000", margin: "15px 0" }}></div>

          {/* Data */}
          <div style={{ fontSize: "16px", margin: "10px 0" }}>
            {printData.date}
          </div>

          {/* Hora */}
          <div style={{ fontSize: "16px", margin: "5px 0" }}>
            {printData.time}
          </div>

          {/* Separador */}
          <div style={{ borderTop: "2px dashed #000", margin: "15px 0" }}></div>

          {/* Mensagem */}
          <div style={{ fontSize: "18px", fontWeight: "bold", margin: "20px 0" }}>
            Aguarde ser chamado
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 flex flex-col items-center justify-center p-4">
      {/* Print Component - Oculto */}
      <div style={{ display: "none" }}>
        <PrintContent />
      </div>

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
          className="h-96 w-96 text-4xl font-bold bg-orange-600 hover:bg-orange-700 text-white rounded-3xl shadow-2xl transform transition hover:scale-105 active:scale-95 flex items-center justify-center"
        >
          {loading ? (
            <Loader2 className="animate-spin mr-4" size={80} />
          ) : (
            <span className="text-4xl">PREFERENCIAL</span>
          )}
        </Button>
      </div>
    </div>
  );
}
