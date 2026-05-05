import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Phone } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";

export default function Admin() {
  const [counterName, setCounterName] = useState("");
  const [counterNumber, setCounterNumber] = useState("");
  const [attendantsByCounter, setAttendantsByCounter] = useState<Record<number, string>>({});

  const countersQuery = trpc.counters.list.useQuery();
  const attendantsQuery = trpc.attendants.list.useQuery();
  const resetTicketsMutation = trpc.tickets.reset.useMutation();
  const createCounterMutation = trpc.counters.create.useMutation();
  const createAttendantMutation = trpc.attendants.create.useMutation();
  const deleteCounterMutation = trpc.counters.delete.useMutation();
  const deleteAttendantMutation = trpc.attendants.delete.useMutation();
  const callNextMutation = trpc.tickets.callNext.useMutation();

  const handleCreateCounter = async () => {
    if (!counterName || !counterNumber) {
      toast.error("Preencha todos os campos");
      return;
    }
    try {
      await createCounterMutation.mutateAsync({
        name: counterName,
        number: parseInt(counterNumber),
      });
      setCounterName("");
      setCounterNumber("");
      toast.success("Guiche criado com sucesso!");
      countersQuery.refetch();
    } catch (error) {
      toast.error("Erro ao criar guiche");
    }
  };

  const handleCreateAttendant = async (counterId: string) => {
    const attendantName = attendantsByCounter[parseInt(counterId)] || "";
    if (!attendantName) {
      toast.error("Digite o nome do atendente");
      return;
    }
    try {
      await createAttendantMutation.mutateAsync({
        name: attendantName,
        counterId: parseInt(counterId),
      });
      setAttendantsByCounter((prev) => ({
        ...prev,
        [parseInt(counterId)]: "",
      }));
      toast.success("Atendente adicionado!");
      attendantsQuery.refetch();
    } catch (error) {
      toast.error("Erro ao adicionar atendente");
    }
  };

  const handleCallNext = async (counterId: number) => {
    const attendants = getAttendantsForCounter(counterId);
    if (attendants.length === 0) {
      toast.error("Nenhum atendente neste guichê");
      return;
    }
    try {
      // Usar o primeiro atendente do guichê
      await callNextMutation.mutateAsync({ counterId, attendantId: attendants[0].id });
      toast.success("Próxima senha chamada!");
    } catch (error) {
      toast.error("Erro ao chamar próxima senha");
    }
  };

  const handleResetTickets = async () => {
    if (window.confirm("Tem certeza que deseja reiniciar as senhas?")) {
      try {
        await resetTicketsMutation.mutateAsync();
        toast.success("Senhas reiniciadas com sucesso!");
      } catch (error) {
        toast.error("Erro ao reiniciar senhas");
      }
    }
  };

  const handleDeleteCounter = async (id: number) => {
    if (window.confirm("Deseja deletar este guiche?")) {
      try {
        await deleteCounterMutation.mutateAsync({ id });
        toast.success("Guiche deletado!");
        countersQuery.refetch();
      } catch (error) {
        toast.error("Erro ao deletar guiche");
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Cabeçalho */}
        <div className="mb-8 flex items-center gap-4">
          <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-16 w-auto" />
          <h1 className="text-4xl font-bold text-blue-600">EcoTicket - Administração</h1>
        </div>

        {/* Botão de Reiniciar Senhas */}
        <div className="mb-8">
          <Button
            onClick={handleResetTickets}
            disabled={resetTicketsMutation.isPending}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-lg font-bold rounded-lg"
          >
            {resetTicketsMutation.isPending ? <Loader2 className="animate-spin mr-2" /> : null}
            Reiniciar Senhas
          </Button>
          <p className="text-sm text-gray-600 mt-2">As senhas serão reiniciadas automaticamente todos os dias às 00:00</p>
        </div>

        {/* Seção de Criar Guichês */}
        <Card className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-blue-600 mb-6">Criar Novo Guichê</h2>
          <div className="flex gap-4 flex-wrap items-end">
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Número do Guichê</label>
              <Input
                type="number"
                value={counterNumber}
                onChange={(e) => setCounterNumber(e.target.value)}
                placeholder="Ex: 1, 2, 3..."
                className="w-full"
              />
            </div>
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nome do Guichê</label>
              <Input
                value={counterName}
                onChange={(e) => setCounterName(e.target.value)}
                placeholder="Ex: Recepção, Consulta..."
                className="w-full"
              />
            </div>
            <Button
              onClick={handleCreateCounter}
              disabled={createCounterMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold"
            >
              <Plus size={20} className="mr-2" />
              Criar
            </Button>
          </div>
        </Card>

        {/* Tabela de Guichês com Atendentes */}
        <Card className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-green-600 mb-6">Guichês e Atendentes</h2>
          
          {countersQuery.data && countersQuery.data.length > 0 ? (
            <div className="space-y-6">
              {countersQuery.data.map((counter) => {
                const attendants = getAttendantsForCounter(counter.id);
                return (
                  <div key={counter.id} className="border-2 border-gray-200 rounded-lg p-6 bg-gray-50">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">
                          Guichê {counter.number} - {counter.name}
                        </h3>
                      </div>
                      <Button
                        onClick={() => handleDeleteCounter(counter.id)}
                        variant="destructive"
                        size="sm"
                        className="bg-red-600 hover:bg-red-700"
                      >
                        <Trash2 size={16} className="mr-1" />
                        Deletar
                      </Button>
                    </div>

                    {/* Atendentes deste Guichê */}
                    <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
                      <h4 className="font-bold text-gray-700 mb-3">Atendentes:</h4>
                      {attendants.length > 0 ? (
                        <div className="space-y-2">
                          {attendants.map((attendant) => (
                            <div key={attendant.id} className="flex items-center justify-between bg-blue-50 p-3 rounded-lg">
                              <span className="font-semibold text-gray-800">{attendant.name}</span>
                              <Button
                                onClick={() => handleDeleteAttendant(attendant.id)}
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:bg-red-100"
                              >
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 italic">Nenhum atendente adicionado</p>
                      )}
                    </div>

                    {/* Adicionar Atendente */}
                    <div className="flex gap-3 items-end mb-4">
                      <div className="flex-1">
                        <Input
                          value={attendantsByCounter[counter.id] || ""}
                          onChange={(e) => setAttendantsByCounter((prev) => ({
                            ...prev,
                            [counter.id]: e.target.value,
                          }))}
                          placeholder="Nome do atendente"
                          className="w-full"
                        />
                      </div>
                      <Button
                        onClick={() => handleCreateAttendant(counter.id.toString())}
                        disabled={createAttendantMutation.isPending}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold"
                      >
                        <Plus size={16} className="mr-1" />
                        Adicionar
                      </Button>
                    </div>

                    {/* Botão de Chamar Próxima Senha */}
                    <Button
                      onClick={() => handleCallNext(counter.id)}
                      disabled={callNextMutation.isPending}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 text-lg font-bold rounded-lg"
                    >
                      <Phone size={20} className="mr-2" />
                      Chamar Próxima Senha
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">Nenhum guichê criado ainda</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
