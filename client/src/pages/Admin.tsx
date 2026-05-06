import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Phone, RotateCcw } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";
const ECOCLINIC_LOGO = "/manus-storage/ecoclinic-logo_8c3c1c9e.png";

export default function Admin() {
  const [newCounterName, setNewCounterName] = useState("");
  const [newCounterNumber, setNewCounterNumber] = useState("");
  const [attendantInputs, setAttendantInputs] = useState<Record<number, string>>({});
  const [calledTickets, setCalledTickets] = useState<any[]>([]);
  const [lastCalledTicket, setLastCalledTicket] = useState<any>(null);

  const countersQuery = trpc.counters.list.useQuery();
  const attendantsQuery = trpc.attendants.list.useQuery();
  const resetTicketsMutation = trpc.tickets.reset.useMutation();
  const createCounterMutation = trpc.counters.create.useMutation();
  const createAttendantMutation = trpc.attendants.create.useMutation();
  const deleteCounterMutation = trpc.counters.delete.useMutation();
  const deleteAttendantMutation = trpc.attendants.delete.useMutation();
  const callNextMutation = trpc.tickets.callNext.useMutation();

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

  const handleCreateAttendant = async (counterId: number) => {
    const name = attendantInputs[counterId];
    if (!name) {
      toast.error("Digite o nome do atendente");
      return;
    }
    try {
      await createAttendantMutation.mutateAsync({
        name,
        counterId,
      });
      setAttendantInputs({ ...attendantInputs, [counterId]: "" });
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

  const handleDeleteCounter = async (id: number) => {
    if (window.confirm("Deseja deletar este guichê?")) {
      try {
        await deleteCounterMutation.mutateAsync({ id });
        toast.success("Guichê deletado!");
        countersQuery.refetch();
      } catch (error) {
        toast.error("Erro ao deletar guichê");
      }
    }
  };

  const handleDeleteAttendant = async (id: number) => {
    if (window.confirm("Deseja deletar este atendente?")) {
      try {
        await deleteAttendantMutation.mutateAsync({ id });
        toast.success("Atendente deletado!");
        attendantsQuery.refetch();
      } catch (error) {
        toast.error("Erro ao deletar atendente");
      }
    }
  };

  const getAttendantsForCounter = (counterId: number) => {
    return attendantsQuery.data?.filter((a) => a.counterId === counterId) || [];
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header com Logos */}
      <div className="flex items-center justify-between px-8 py-6 border-b border-gray-200">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-12 w-auto" />
        <img src={ECOCLINIC_LOGO} alt="EcoClinic" className="h-16 w-auto" />
      </div>

      {/* Conteúdo Principal */}
      <div className="p-8 max-w-7xl mx-auto">
        {/* Seção 1: Chamar Senhas */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">📞 Chamar Senhas</h2>
          
          {/* Última Senha Chamada */}
          {lastCalledTicket && (
            <Card className="p-8 mb-8 bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-400">
              <h3 className="text-2xl font-bold text-green-700 mb-4">Última Senha Chamada</h3>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Número</p>
                  <p className="text-5xl font-bold text-green-600">
                    {lastCalledTicket.displayNumber ||
                      `${lastCalledTicket.type === "normal" ? "N" : "P"}${String(lastCalledTicket.number).padStart(3, "0")}`}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Guichê</p>
                  <p className="text-5xl font-bold text-blue-600">#{lastCalledTicket.counterId}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Atendente</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {attendantsQuery.data?.find((a) => a.id === lastCalledTicket.attendantId)?.name || "---"}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Botões de Chamar Senhas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {countersQuery.isLoading ? (
              <div className="col-span-full flex justify-center py-12">
                <Loader2 className="animate-spin" size={48} />
              </div>
            ) : countersQuery.data && countersQuery.data.length > 0 ? (
              countersQuery.data.map((counter) => (
                <Card key={counter.id} className="p-6 bg-white border-2 border-gray-200">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">{counter.name}</h3>
                  <div className="space-y-3">
                    {getAttendantsForCounter(counter.id).length > 0 ? (
                      getAttendantsForCounter(counter.id).map((attendant) => (
                        <Button
                          key={attendant.id}
                          onClick={() => handleCallNext(counter.id, attendant.id)}
                          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold rounded-lg flex items-center justify-center gap-2"
                        >
                          <Phone size={20} />
                          Chamar - {attendant.name}
                        </Button>
                      ))
                    ) : (
                      <p className="text-gray-500 text-center py-3">Nenhum atendente</p>
                    )}
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-8">
                <p className="text-lg text-gray-600">Nenhum guichê criado ainda</p>
              </div>
            )}
          </div>
        </div>

        {/* Seção 2: Histórico de Senhas Chamadas (Recall) */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">🔄 Histórico de Senhas Chamadas</h2>
          
          {calledTickets.length > 0 ? (
            <Card className="p-6 bg-white border-2 border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {calledTickets.map((ticket, index) => (
                  <Button
                    key={index}
                    onClick={() => handleRecallTicket(ticket)}
                    className="bg-blue-100 hover:bg-blue-200 text-blue-800 border-2 border-blue-300 py-4 text-base font-semibold rounded-lg flex flex-col items-center justify-center gap-2"
                  >
                    <span className="text-2xl font-bold">
                      {ticket.displayNumber ||
                        `${ticket.type === "normal" ? "N" : "P"}${String(ticket.number).padStart(3, "0")}`}
                    </span>
                    <span className="text-xs">Guichê #{ticket.counterId}</span>
                  </Button>
                ))}
              </div>
            </Card>
          ) : (
            <Card className="p-6 bg-white border-2 border-gray-200 text-center">
              <p className="text-lg text-gray-600">Nenhuma senha chamada ainda</p>
            </Card>
          )}
        </div>

        {/* Seção 3: Gerenciar Guichês e Atendentes */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">⚙️ Gerenciar Guichês e Atendentes</h2>

          {/* Criar Novo Guichê */}
          <Card className="p-6 bg-white border-2 border-blue-300 mb-8">
            <h3 className="text-xl font-bold text-blue-700 mb-4">Criar Novo Guichê</h3>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nome do Guichê
                </label>
                <Input
                  value={newCounterName}
                  onChange={(e) => setNewCounterName(e.target.value)}
                  placeholder="Ex: Recepção, Triagem"
                  className="text-base p-3 border-2 border-gray-300"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Número do Guichê
                </label>
                <Input
                  value={newCounterNumber}
                  onChange={(e) => setNewCounterNumber(e.target.value)}
                  placeholder="Ex: 1, 2, 3"
                  type="number"
                  className="text-base p-3 border-2 border-gray-300"
                />
              </div>
              <Button
                onClick={handleCreateCounter}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-base font-semibold rounded-lg flex items-center gap-2"
              >
                <Plus size={20} /> Criar
              </Button>
            </div>
          </Card>

          {/* Lista de Guichês com Atendentes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {countersQuery.isLoading ? (
              <div className="col-span-full flex justify-center py-12">
                <Loader2 className="animate-spin" size={48} />
              </div>
            ) : countersQuery.data && countersQuery.data.length > 0 ? (
              countersQuery.data.map((counter) => (
                <Card key={counter.id} className="p-6 bg-white border-2 border-orange-300">
                  <div className="flex justify-between items-start mb-4 pb-3 border-b border-orange-200">
                    <div>
                      <h4 className="text-lg font-bold text-gray-800">{counter.name}</h4>
                      <p className="text-sm text-gray-600">Guichê #{counter.number}</p>
                    </div>
                    <Button
                      onClick={() => handleDeleteCounter(counter.id)}
                      className="bg-red-500 hover:bg-red-600 text-white p-2 rounded"
                    >
                      <Trash2 size={18} />
                    </Button>
                  </div>

                  {/* Atendentes do Guichê */}
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-700 mb-3">Atendentes:</p>
                    <div className="space-y-2 mb-4">
                      {getAttendantsForCounter(counter.id).length > 0 ? (
                        getAttendantsForCounter(counter.id).map((attendant) => (
                          <div
                            key={attendant.id}
                            className="flex justify-between items-center bg-gray-100 p-3 rounded"
                          >
                            <span className="text-sm font-medium text-gray-800">{attendant.name}</span>
                            <Button
                              onClick={() => handleDeleteAttendant(attendant.id)}
                              className="bg-red-500 hover:bg-red-600 text-white p-1 rounded"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-gray-500 italic">Nenhum atendente</p>
                      )}
                    </div>
                  </div>

                  {/* Adicionar Atendente */}
                  <div className="flex gap-2">
                    <Input
                      value={attendantInputs[counter.id] || ""}
                      onChange={(e) =>
                        setAttendantInputs({
                          ...attendantInputs,
                          [counter.id]: e.target.value,
                        })
                      }
                      placeholder="Nome do atendente"
                      className="text-sm p-2 border-2 border-gray-300"
                    />
                    <Button
                      onClick={() => handleCreateAttendant(counter.id)}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 text-sm font-semibold rounded"
                    >
                      <Plus size={16} />
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-8">
                <p className="text-lg text-gray-600">Nenhum guichê criado</p>
              </div>
            )}
          </div>
        </div>

        {/* Seção 4: Reset de Senhas */}
        <div className="flex justify-end">
          <Button
            onClick={handleResetTickets}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-lg font-bold rounded-lg flex items-center gap-2"
          >
            <RotateCcw size={24} /> Reiniciar Senhas
          </Button>
        </div>
      </div>
    </div>
  );
}
