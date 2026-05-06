import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const ECOCLINIC_LOGO = "/manus-storage/ecoclinic-logo_8c3c1c9e.png";

export default function Admin() {
  const [attendantNames, setAttendantNames] = useState<Record<number, string>>({});
  const [calledTickets, setCalledTickets] = useState<any[]>([]);
  const [lastCalledTicket, setLastCalledTicket] = useState<any>(null);
  const [initialized, setInitialized] = useState(false);

  const countersQuery = trpc.counters.list.useQuery();
  const attendantsQuery = trpc.attendants.list.useQuery();
  const resetTicketsMutation = trpc.tickets.reset.useMutation();
  const createCounterMutation = trpc.counters.create.useMutation();
  const createAttendantMutation = trpc.attendants.create.useMutation();
  const callNextMutation = trpc.tickets.callNext.useMutation();

  // Inicializar com 10 guichês se não existirem
  useEffect(() => {
    if (!initialized && countersQuery.data && countersQuery.data.length === 0) {
      initializeCounters();
      setInitialized(true);
    }
  }, [countersQuery.data, initialized]);

  const initializeCounters = async () => {
    for (let i = 1; i <= 10; i++) {
      try {
        await createCounterMutation.mutateAsync({
          name: `Guichê ${String(i).padStart(2, "0")}`,
          number: i,
        });
      } catch (error) {
        console.error(`Erro ao criar guichê ${i}`);
      }
    }
    setTimeout(() => countersQuery.refetch(), 500);
  };

  const handleAddAttendant = async (counterId: number) => {
    const name = attendantNames[counterId];
    if (!name || name.trim() === "") {
      toast.error("Digite o nome do atendente");
      return;
    }
    try {
      await createAttendantMutation.mutateAsync({
        name: name.trim(),
        counterId,
      });
      setAttendantNames({ ...attendantNames, [counterId]: "" });
      toast.success("Atendente adicionado!");
      attendantsQuery.refetch();
    } catch (error) {
      toast.error("Erro ao adicionar atendente");
    }
  };

  const handleCallNext = async (counterId: number, attendantId: number) => {
    try {
      const result = await callNextMutation.mutateAsync({ counterId, attendantId });
      setLastCalledTicket(result);
      setCalledTickets([result, ...calledTickets]);
      toast.success("Próxima senha chamada!");
      countersQuery.refetch();
    } catch (error) {
      toast.error("Erro ao chamar próxima senha");
    }
  };

  const handleRecallTicket = (ticket: any) => {
    setLastCalledTicket(ticket);
    toast.success("Senha rechamada!");
  };

  const handleResetTickets = async () => {
    if (window.confirm("Tem certeza que deseja reiniciar as senhas?")) {
      try {
        await resetTicketsMutation.mutateAsync();
        setCalledTickets([]);
        setLastCalledTicket(null);
        toast.success("Senhas reiniciadas com sucesso!");
      } catch (error) {
        toast.error("Erro ao reiniciar senhas");
      }
    }
  };

  const getAttendantsForCounter = (counterId: number) => {
    return attendantsQuery.data?.filter((a) => a.counterId === counterId) || [];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50">
      {/* Header com Logos */}
      <div className="flex items-center justify-between px-8 py-6 bg-white border-b border-gray-200">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-12 w-auto" />
        <img src={ECOCLINIC_LOGO} alt="EcoClinic" className="h-16 w-auto" />
      </div>

      {/* Conteúdo Principal */}
      <div className="p-8 max-w-7xl mx-auto">
        {/* Seção: Última Senha Chamada */}
        {lastCalledTicket && (
          <Card className="p-8 mb-8 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl shadow-lg">
            <h3 className="text-2xl font-bold mb-6">Última Senha Chamada</h3>
            <div className="grid grid-cols-3 gap-8">
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Número</p>
                <p className="text-6xl font-bold">
                  {lastCalledTicket.displayNumber ||
                    `${lastCalledTicket.type === "normal" ? "N" : "P"}${String(lastCalledTicket.number).padStart(3, "0")}`}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Guichê</p>
                <p className="text-6xl font-bold">#{lastCalledTicket.counterId}</p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90 mb-2">Atendente</p>
                <p className="text-3xl font-bold">
                  {attendantsQuery.data?.find((a) => a.id === lastCalledTicket.attendantId)?.name || "---"}
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Seção: Guichês e Atendentes */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Guichês e Atendentes</h2>

          {countersQuery.isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-blue-600" size={48} />
            </div>
          ) : countersQuery.data && countersQuery.data.length > 0 ? (
            <div className="space-y-4">
              {countersQuery.data.map((counter) => {
                const attendants = getAttendantsForCounter(counter.id);
                return (
                  <Card key={counter.id} className="p-6 bg-white rounded-xl shadow-md">
                    <div className="flex items-center gap-6">
                      {/* Informações do Guichê */}
                      <div className="min-w-fit">
                        <p className="text-sm text-gray-600 mb-1">Guichê</p>
                        <p className="text-3xl font-bold text-blue-600">{counter.name}</p>
                      </div>

                      {/* Atendentes Existentes */}
                      {attendants.length > 0 && (
                        <div className="flex-1">
                          <div className="flex flex-wrap gap-3">
                            {attendants.map((attendant) => (
                              <Button
                                key={attendant.id}
                                onClick={() => handleCallNext(counter.id, attendant.id)}
                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 text-base font-semibold rounded-lg"
                              >
                                Chamar - {attendant.name}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Campo para Adicionar Atendente */}
                      <div className="flex gap-2 min-w-fit">
                        <Input
                          value={attendantNames[counter.id] || ""}
                          onChange={(e) =>
                            setAttendantNames({
                              ...attendantNames,
                              [counter.id]: e.target.value,
                            })
                          }
                          placeholder="Nome atendente"
                          className="text-base p-3 border-2 border-gray-300 rounded-lg w-40"
                          onKeyPress={(e) => {
                            if (e.key === "Enter") {
                              handleAddAttendant(counter.id);
                            }
                          }}
                        />
                        <Button
                          onClick={() => handleAddAttendant(counter.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-base font-semibold rounded-lg"
                        >
                          Adicionar
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-8 bg-white text-center rounded-xl shadow-md">
              <p className="text-lg text-gray-600">Carregando guichês...</p>
            </Card>
          )}
        </div>

        {/* Seção: Histórico de Senhas Chamadas */}
        {calledTickets.length > 0 && (
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Histórico de Senhas</h2>
            <Card className="p-6 bg-white rounded-xl shadow-md">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {calledTickets.slice(0, 20).map((ticket, index) => (
                  <Button
                    key={index}
                    onClick={() => handleRecallTicket(ticket)}
                    className="bg-orange-100 hover:bg-orange-200 text-orange-800 border-2 border-orange-300 py-4 text-base font-semibold rounded-lg flex flex-col items-center justify-center gap-2"
                  >
                    <span className="text-3xl font-bold">
                      {ticket.displayNumber ||
                        `${ticket.type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`}
                    </span>
                    <span className="text-xs">Guichê #{ticket.counterId}</span>
                  </Button>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Botão Reset */}
        <div className="flex justify-end">
          <Button
            onClick={handleResetTickets}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-lg font-bold rounded-lg"
          >
            Reiniciar Senhas
          </Button>
        </div>
      </div>
    </div>
  );
}
