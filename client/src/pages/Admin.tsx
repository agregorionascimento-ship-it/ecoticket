import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const ECOCLINIC_LOGO = "/manus-storage/clinic-logo_4b61c0a4.png";

export default function Admin() {
  const [newCounterName, setNewCounterName] = useState("");
  const [newCounterNumber, setNewCounterNumber] = useState("");
  const [attendantNames, setAttendantNames] = useState<Record<number, string>>({});
  const [calledTickets, setCalledTickets] = useState<any[]>([]);
  const [lastCalledTicket, setLastCalledTicket] = useState<any>(null);
  const [initialized, setInitialized] = useState(false);

  const countersQuery = trpc.counters.list.useQuery();
  const attendantsQuery = trpc.attendants.list.useQuery();
  const resetTicketsMutation = trpc.tickets.reset.useMutation();
  const createCounterMutation = trpc.counters.create.useMutation();
  const createAttendantMutation = trpc.attendants.create.useMutation();
  const deleteCounterMutation = trpc.counters.delete.useMutation();
  const deleteAttendantMutation = trpc.attendants.delete.useMutation();
  const callNextMutation = trpc.tickets.callNext.useMutation();

  // Inicializar com 1 guichê se não existirem
  useEffect(() => {
    if (!initialized && countersQuery.data && countersQuery.data.length === 0) {
      initializeFirstCounter();
      setInitialized(true);
    }
  }, [countersQuery.data, initialized]);

  const initializeFirstCounter = async () => {
    try {
      await createCounterMutation.mutateAsync({
        name: "Guichê 01",
        number: 1,
      });
      setTimeout(() => countersQuery.refetch(), 500);
    } catch (error) {
      console.error("Erro ao criar guichê inicial");
    }
  };

  const handleCreateCounter = async () => {
    if (!newCounterName || !newCounterNumber) {
      toast.error("Preencha todos os campos");
      return;
    }
    try {
      await createCounterMutation.mutateAsync({
        name: newCounterName,
        number: parseInt(newCounterNumber),
      });
      setNewCounterName("");
      setNewCounterNumber("");
      toast.success("Guichê criado com sucesso!");
      countersQuery.refetch();
    } catch (error) {
      toast.error("Erro ao criar guichê");
    }
  };

  const handleDeleteCounter = async (id: number) => {
    if (window.confirm("Tem certeza que deseja deletar este guichê?")) {
      try {
        await deleteCounterMutation.mutateAsync({ id });
        toast.success("Guichê deletado!");
        countersQuery.refetch();
      } catch (error) {
        toast.error("Erro ao deletar guichê");
      }
    }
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

  const handleDeleteAttendant = async (id: number) => {
    if (window.confirm("Tem certeza que deseja deletar este atendente?")) {
      try {
        await deleteAttendantMutation.mutateAsync({ id });
        toast.success("Atendente deletado!");
        attendantsQuery.refetch();
      } catch (error) {
        toast.error("Erro ao deletar atendente");
      }
    }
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
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-10 w-auto" />
        <img src={ECOCLINIC_LOGO} alt="EcoClinic" className="h-12 w-auto" />
      </div>

      {/* Conteúdo Principal */}
      <div className="p-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-3 gap-6">
          {/* Coluna 1: Guichês e Atendentes */}
          <div className="col-span-2">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Guichês</h2>

            {countersQuery.isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-blue-600" size={32} />
              </div>
            ) : countersQuery.data && countersQuery.data.length > 0 ? (
              <div className="space-y-3 mb-6">
                {countersQuery.data.map((counter) => {
                  const attendants = getAttendantsForCounter(counter.id);
                  return (
                    <Card key={counter.id} className="p-4 bg-white rounded-lg shadow-sm">
                      <div className="flex items-center gap-4">
                        {/* Nome do Guichê */}
                        <div className="min-w-fit">
                          <p className="text-lg font-bold text-blue-600">{counter.name}</p>
                        </div>

                        {/* Botões de Atendentes */}
                        {attendants.length > 0 && (
                          <div className="flex flex-wrap gap-2 items-center">
                            {attendants.map((attendant) => (
                              <div key={attendant.id} className="flex items-center gap-1">
                                <Button
                                  onClick={() => handleCallNext(counter.id, attendant.id)}
                                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 text-sm font-semibold rounded"
                                >
                                  {attendant.name}
                                </Button>
                                <Button
                                  onClick={() => handleDeleteAttendant(attendant.id)}
                                  className="bg-red-600 hover:bg-red-700 text-white px-2 py-2 text-sm font-semibold rounded"
                                  title="Deletar atendente"
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Campo para Adicionar Atendente */}
                        <div className="flex gap-2 ml-auto">
                          <Input
                            value={attendantNames[counter.id] || ""}
                            onChange={(e) =>
                              setAttendantNames({
                                ...attendantNames,
                                [counter.id]: e.target.value,
                              })
                            }
                            placeholder="Atendente"
                            className="text-sm p-2 border-2 border-gray-300 rounded w-32"
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                handleAddAttendant(counter.id);
                              }
                            }}
                          />
                          <Button
                            onClick={() => handleAddAttendant(counter.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 text-sm font-semibold rounded"
                          >
                            +
                          </Button>
                          <Button
                            onClick={() => handleDeleteCounter(counter.id)}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 text-sm font-semibold rounded"
                            title="Deletar guichê"
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="p-4 bg-white text-center rounded-lg shadow-sm mb-6">
                <p className="text-gray-600">Carregando guichês...</p>
              </Card>
            )}

            {/* Criar Novo Guichê */}
            <Card className="p-4 bg-white rounded-lg shadow-sm">
              <h3 className="text-sm font-bold text-gray-700 mb-3">Criar Novo Guichê</h3>
              <div className="flex gap-2">
                <Input
                  value={newCounterName}
                  onChange={(e) => setNewCounterName(e.target.value)}
                  placeholder="Nome"
                  className="text-sm p-2 border-2 border-gray-300 rounded flex-1"
                />
                <Input
                  value={newCounterNumber}
                  onChange={(e) => setNewCounterNumber(e.target.value)}
                  placeholder="Número"
                  type="number"
                  className="text-sm p-2 border-2 border-gray-300 rounded w-20"
                />
                <Button
                  onClick={handleCreateCounter}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-semibold rounded"
                >
                  Criar
                </Button>
              </div>
            </Card>
          </div>

          {/* Coluna 2: Última Senha e Histórico */}
          <div>
            {/* Última Senha Chamada - Discreto */}
            {lastCalledTicket && (
              <Card className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg shadow-sm mb-4">
                <p className="text-xs text-gray-600 mb-2">Última Senha</p>
                <div className="text-center">
                  <p className="text-4xl font-bold text-blue-600 mb-1">
                    {lastCalledTicket.displayNumber ||
                      `${lastCalledTicket.type === "normal" ? "N" : "P"}${String(lastCalledTicket.number).padStart(3, "0")}`}
                  </p>
                  <p className="text-xs text-gray-600">
                    Guichê #{lastCalledTicket.counterId}
                  </p>
                </div>
              </Card>
            )}

            {/* Histórico de Senhas */}
            <div>
              <h3 className="text-sm font-bold text-gray-700 mb-3">Histórico</h3>
              {calledTickets.length > 0 ? (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {calledTickets.slice(0, 15).map((ticket, index) => (
                    <Button
                      key={index}
                      onClick={() => handleRecallTicket(ticket)}
                      className="w-full bg-orange-100 hover:bg-orange-200 text-orange-800 border-2 border-orange-300 py-2 text-sm font-semibold rounded flex items-center justify-between px-3"
                    >
                      <span className="font-bold">
                        {ticket.displayNumber ||
                          `${ticket.type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`}
                      </span>
                      <span className="text-xs">Rechamar</span>
                    </Button>
                  ))}
                </div>
              ) : (
                <Card className="p-3 bg-white text-center rounded-lg shadow-sm">
                  <p className="text-xs text-gray-600">Nenhuma senha chamada</p>
                </Card>
              )}
            </div>
          </div>
        </div>

        {/* Botão Reset - Rodapé */}
        <div className="flex justify-end mt-6">
          <Button
            onClick={handleResetTickets}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 text-sm font-bold rounded"
          >
            Reiniciar Senhas
          </Button>
        </div>
      </div>
    </div>
  );
}
