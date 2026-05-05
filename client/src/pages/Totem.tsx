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
  const [lastTicket, setLastTicket] = useState<any>(null);
  const [printerConnected, setPrinterConnected] = useState(false);
  const [clinicLogoBase64, setClinicLogoBase64] = useState<string>("");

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

    // Verifica disponibilidade de WebUSB
    if (!ElginPrinter.isWebUSBAvailable()) {
      toast.error("WebUSB não disponível neste navegador");
    }
  }, []);

  const handleConnectPrinter = async () => {
    try {
      const connected = await printer.connect();
      if (connected) {
        setPrinterConnected(true);
        toast.success("Impressora conectada!");
      } else {
        toast.error("Não foi possível conectar à impressora");
      }
    } catch (error) {
      toast.error("Erro ao conectar impressora");
      console.error(error);
    }
  };

  const handleCreateTicket = async (type: "normal" | "preferential") => {
    setLoading(true);
    try {
      const ticket = await createTicketMutation.mutateAsync({ type });
      setLastTicket(ticket);

      if (ticket) {
        const displayNumber =
          ticket.displayNumber ||
          `${type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`;
        const ticketType = type === "normal" ? "NORMAL" : "PREFERENCIAL";
        const now = new Date();
        const date = now.toLocaleDateString("pt-BR");
        const time = now.toLocaleTimeString("pt-BR");

        // Tenta imprimir se impressora está conectada
        if (printerConnected && clinicLogoBase64) {
          try {
            const printed = await printer.printTicket(
              clinicLogoBase64,
              displayNumber,
              ticketType,
              date,
              time
            );

            if (printed) {
              toast.success(`Senha ${displayNumber} impressa!`);
            } else {
              toast.warning(`Senha ${displayNumber} gerada, mas impressão falhou`);
            }
          } catch (error) {
            console.error("Erro ao imprimir:", error);
            toast.warning(`Senha ${displayNumber} gerada, mas impressão falhou`);
          }
        } else {
          toast.success(`Senha ${displayNumber} gerada com sucesso!`);
          if (!printerConnected) {
            toast.info("Conecte a impressora para imprimir");
          }
        }

        // Redireciona para painel de senhas após 3 segundos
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 flex flex-col items-center justify-center p-4">
      {/* Logo EcoTicket */}
      <div className="mb-12">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-32 w-auto" />
      </div>

      {/* Status da Impressora */}
      <div className="mb-8 flex gap-4">
        <div
          className={`px-6 py-3 rounded-lg font-bold text-white ${
            printerConnected ? "bg-green-600" : "bg-red-600"
          }`}
        >
          {printerConnected ? "✓ Impressora Conectada" : "✗ Impressora Desconectada"}
        </div>
        {!printerConnected && (
          <Button
            onClick={handleConnectPrinter}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 font-bold rounded-lg"
          >
            Conectar Impressora
          </Button>
        )}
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
          className="h-96 w-96 text-5xl font-bold bg-orange-600 hover:bg-orange-700 text-white rounded-3xl shadow-2xl transform transition hover:scale-105 active:scale-95 flex items-center justify-center"
        >
          {loading ? (
            <Loader2 className="animate-spin mr-4" size={80} />
          ) : (
            <span className="text-4xl">PREFERENCIAL</span>
          )}
        </Button>
      </div>

      {/* Última senha gerada */}
      {lastTicket && (
        <div className="mt-24 p-16 bg-white rounded-2xl shadow-lg border-4 border-green-500">
          <p className="text-4xl text-gray-700 mb-8">Última senha gerada:</p>
          <div className="text-8xl font-bold text-blue-600">
            {lastTicket.displayNumber ||
              `${lastTicket.type === "normal" ? "N" : "P"}${String(lastTicket.number).padStart(3, "0")}`}
          </div>
          <p className="text-4xl text-orange-600 mt-8 font-semibold">
            {lastTicket.type === "normal" ? "NORMAL" : "PREFERENCIAL"}
          </p>
        </div>
      )}
    </div>
  );
}
