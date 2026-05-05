import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";

export default function CallPanel() {
  const [currentTicket, setCurrentTicket] = useState<any>(null);
  const [waitingTickets, setWaitingTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const getCurrentTicketQuery = trpc.tickets.getCurrent.useQuery();
  const getWaitingTicketsQuery = trpc.tickets.getWaiting.useQuery();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const current = await getCurrentTicketQuery.refetch();
        const waiting = await getWaitingTicketsQuery.refetch();
        setCurrentTicket(current.data);
        setWaitingTickets(waiting.data || []);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 3000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 p-8">
      <div className="text-center mb-8">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-16 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-blue-600">Painel de Chamada</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        <div className="lg:col-span-2">
          <Card className="bg-white rounded-2xl shadow-2xl p-8 border-4 border-blue-500">
            {currentTicket ? (
              <div className="text-center">
                <div className="text-gray-600 text-xl mb-4">Atendendo:</div>
                <div className="text-9xl font-bold text-blue-600 mb-6">
                  {currentTicket.displayNumber || `${currentTicket.type === "normal" ? "N" : "P"}${String(currentTicket.number).padStart(3, "0")}`}
                </div>
                <div className="text-3xl font-semibold text-gray-700 mb-4">
                  {currentTicket.type === "normal" ? "NORMAL" : "PREFERENCIAL"}
                </div>
                {currentTicket.counterId && (
                  <div className="text-2xl text-orange-500 font-bold mb-2">Guiche {currentTicket.counterId}</div>
                )}
                {currentTicket.attendantId && (
                  <div className="text-lg text-gray-600">Atendente: {currentTicket.attendantId}</div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-4xl text-gray-400">Nenhuma senha sendo atendida</div>
              </div>
            )}
          </Card>
        </div>

        <div>
          <Card className="bg-white rounded-2xl shadow-lg p-6 border-2 border-green-500">
            <h2 className="text-xl font-bold text-green-600 mb-4">Proximas Senhas</h2>
            <div className="space-y-3">
              {waitingTickets.slice(0, 5).map((ticket, index) => (
                <div
                  key={ticket.id}
                  className="bg-gradient-to-r from-green-50 to-green-100 p-3 rounded-lg border-l-4 border-green-500"
                >
                  <div className="text-2xl font-bold text-green-600">
                    {ticket.displayNumber || `${ticket.type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`}
                  </div>
                  <Badge className={ticket.type === "normal" ? "bg-blue-500" : "bg-orange-500"}>
                    {ticket.type === "normal" ? "Normal" : "Preferencial"}
                  </Badge>
                </div>
              ))}
              {waitingTickets.length === 0 && (
                <div className="text-center py-8 text-gray-400">Nenhuma senha aguardando</div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
