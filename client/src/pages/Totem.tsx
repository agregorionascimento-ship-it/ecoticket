import { useState } from "react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Printer } from "lucide-react";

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

      // Tentar imprimir
      if (ticket) {
        await printTicket(ticket);
        toast.success(`Senha ${ticket.number} gerada com sucesso!`);
      }
    } catch (error) {
      toast.error("Erro ao gerar senha");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const printTicket = async (ticket: any) => {
    try {
      // Verificar se WebUSB está disponível
      const nav = navigator as any;
      if (!nav.usb) {
        toast.error("WebUSB não disponível neste navegador");
        return;
      }

      // Solicitar permissão para acessar a impressora
      const device = await nav.usb.requestDevice({
        filters: [{ vendorId: 0x04b8 }], // Epson
      });

      if (!device) {
        toast.error("Nenhuma impressora encontrada");
        return;
      }

      await device.open();
      await device.selectConfiguration(1);
      await device.claimInterface(0);

      // Gerar ESC-POS commands
      const commands = generateESCPOS(ticket);

      // Enviar para impressora
      await device.transferOut(1, commands);

      await device.close();
      toast.success("Ticket impresso com sucesso!");
    } catch (error) {
      console.error("Erro ao imprimir:", error);
      toast.warning("Não foi possível imprimir. Verifique a impressora.");
    }
  };

  const generateESCPOS = (ticket: any) => {
    const encoder = new TextEncoder();
    const commands: number[] = [];

    const addText = (text: string) => {
      const encoded = encoder.encode(text);
      for (let i = 0; i < encoded.length; i++) {
        commands.push(encoded[i]);
      }
    };

    // Reset
    addText("\x1B\x40");

    // Centralizar
    addText("\x1B\x61\x01");

    // Logo da clínica
    addText("ECOCLÍNIC\n");
    addText("Medicina do Trabalho\n\n");

    // Tipo de senha
    const typeLabel = ticket.type === "normal" ? "SENHA NORMAL" : "SENHA PREFERENCIAL";
    addText(`\x1B\x21\x30${typeLabel}\n`);

    // Número da senha em grande
    addText("\x1B\x21\x38");
    addText(`${ticket.number}\n`);
    addText("\x1B\x21\x00");

    // Data e hora
    const now = new Date();
    const dateStr = now.toLocaleString("pt-BR");
    addText(`${dateStr}\n\n`);

    // Mensagem
    addText("Aguarde ser chamado\n");
    addText("no guichê\n\n");

    // Corte de papel
    addText("\x1B\x69");

    return new Uint8Array(commands);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 flex flex-col items-center justify-center p-4">
      {/* Header com logo */}
      <div className="mb-12 text-center">
        <img
          src={ECOTICKET_LOGO}
          alt="EcoTicket"
          className="h-24 mx-auto mb-4"
        />
        <h1 className="text-4xl font-bold text-blue-600">EcoTicket</h1>
        <p className="text-gray-600 mt-2">Sistema de Autoatendimento</p>
      </div>

      {/* Botões principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl w-full mb-12">
        {/* Botão Normal */}
        <Button
          onClick={() => handleCreateTicket("normal")}
          disabled={loading}
          className="h-48 text-2xl font-bold bg-blue-500 hover:bg-blue-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all"
        >
          {loading ? (
            <Loader2 className="animate-spin mr-2" />
          ) : (
            <div className="flex flex-col items-center gap-2">
              <span>NORMAL</span>
              <span className="text-sm">Clique aqui</span>
            </div>
          )}
        </Button>

        {/* Botão Preferencial */}
        <Button
          onClick={() => handleCreateTicket("preferential")}
          disabled={loading}
          className="h-48 text-2xl font-bold bg-green-500 hover:bg-green-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all"
        >
          {loading ? (
            <Loader2 className="animate-spin mr-2" />
          ) : (
            <div className="flex flex-col items-center gap-2">
              <span>PREFERENCIAL</span>
              <span className="text-sm">Clique aqui</span>
            </div>
          )}
        </Button>
      </div>

      {/* Exibir última senha gerada */}
      {lastTicket && (
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center border-2 border-orange-400">
          <div className="text-gray-600 mb-2">Sua Senha:</div>
          <div className="text-6xl font-bold text-blue-600 mb-4">{lastTicket.number}</div>
          <div className="text-lg font-semibold text-gray-700 mb-2">
            {lastTicket.type === "normal" ? "NORMAL" : "PREFERENCIAL"}
          </div>
          <div className="text-sm text-gray-500">Aguarde ser chamado</div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-12 text-center text-gray-600">
        <p className="text-sm">Retire seu comprovante na impressora</p>
      </div>
    </div>
  );
}
