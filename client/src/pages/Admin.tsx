import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Phone, X } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";

export default function Admin() {
  const [showCounterForm, setShowCounterForm] = useState(false);
  const [showAttendantForm, setShowAttendantForm] = useState<number | null>(null);
  const [counterName, setCounterName] = useState("");
  const [counterNumber, setCounterNumber] = useState("");
  const [attendantName, setAttendantName] = useState("");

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
      setShowCounterForm(false);
      toast.success("Guiche criado com sucesso!");
      countersQuery.refetch();
    } catch (error) {
      toast.error("Erro ao criar guiche");
    }
  };

  const handleCreateAttendant = async (counterId: number) => {
    if (!attendantName) {
      toast.error("Digite o nome do atendente");
      return;
    }
    try {
      await createAttendantMutation.mutateAsync({
        name: attendantName,
        counterId,
      });
      setAttendantName("");
      setShowAttendantForm(null);
      toast.success("Atendente adicionado!");
      attendantsQuery.refetch();
    } catch (error) {
      toast.error("Erro ao adicionar atendente");
    }
  };

  const handleCallNext = async (counterId: number, attendantId: number) => {
    try {
      await callNextMutation.mutateAsync({ counterId, attendantId });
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
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-16 w-auto" />
            <h1 className="text-4xl font-bold text-blue-600">Administração</h1>
          </div>
          <Button
            onClick={handleResetTickets}
            disabled={resetTicketsMutation.isPending}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 text-lg font-bold rounded-lg"
          >
            {resetTicketsMutation.isPending ? <Loader2 className="animate-spin mr-2" /> : null}
            Reiniciar Senhas
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Seção de Criar Guichês */}
          <Card className="bg-white rounded-xl shadow-lg p-6 lg:col-span-1">
            <h2 className="text-2xl font-bold text-blue-600 mb-6">Guichês</h2>
            
            {showCounterForm ? (
              <div className="space-y-4 mb-6">
                <Input
                  type="number"
                  value={counterNumber}
                  onChange={(e) => setCounterNumber(e.target.value)}
                  placeholder="Número"
                  className="w-full"
                />
                <Input
                  value={counterName}
                  onChange={(e) => setCounterName(e.target.value)}
                  placeholder="Nome (ex: Recepção)"
                  className="w-full"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleCreateCounter}
                    disabled={createCounterMutation.isPending}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Criar
                  </Button>
                  <Button
                    onClick={() => {
                      setShowCounterForm(false);
                      setCounterName("");
                      setCounterNumber("");
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={() => setShowCounterForm(true)}
                className="w-full bg-green-600 hover:bg-green-700 text-white mb-6"
              >
                <Plus size={20} className="mr-2" />
                Novo Guichê
              </Button>
            )}

            <div className="space-y-2">
              {countersQuery.data && countersQuery.data.length > 0 ? (
                countersQuery.data.map((counter) => (
                  <div key={counter.id} className="flex items-center justify-between bg-blue-50 p-3 rounded-lg">
                    <span className="font-semibold text-gray-800">
                      Guichê {counter.number} - {counter.name}
                    </span>
                    <Button
                      onClick={() => handleDeleteCounter(counter.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 italic text-center py-4">Nenhum guichê</p>
              )}
            </div>
          </Card>

          {/* Seção de Atendentes e Chamar Senhas */}
          <div className="lg:col-span-2 space-y-6">
            {countersQuery.data && countersQuery.data.length > 0 ? (
              countersQuery.data.map((counter) => {
                const attendants = getAttendantsForCounter(counter.id);
                return (
                  <Card key={counter.id} className="bg-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold text-gray-800">
                        Guichê {counter.number} - {counter.name}
                      </h3>
                    </div>

                    {/* Atendentes */}
                    <div className="mb-6">
                      <h4 className="font-bold text-gray-700 mb-3">Atendentes:</h4>
                      <div className="space-y-2 mb-4">
                        {attendants.length > 0 ? (
                          attendants.map((attendant) => (
                            <div key={attendant.id} className="flex items-center justify-between bg-green-50 p-3 rounded-lg">
                              <span className="font-semibold text-gray-800">{attendant.name}</span>
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => handleCallNext(counter.id, attendant.id)}
                                  disabled={callNextMutation.isPending}
                                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-1 text-sm"
                                >
                                  <Phone size={14} className="mr-1" />
                                  Chamar
                                </Button>
                                <Button
                                  onClick={() => handleDeleteAttendant(attendant.id)}
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-600 hover:bg-red-100"
                                >
                                  <Trash2 size={16} />
                                </Button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-500 italic">Nenhum atendente</p>
                        )}
                      </div>

                      {/* Adicionar Atendente */}
                      {showAttendantForm === counter.id ? (
                        <div className="flex gap-2">
                          <Input
                            value={attendantName}
                            onChange={(e) => setAttendantName(e.target.value)}
                            placeholder="Nome do atendente"
                            className="flex-1"
                          />
                          <Button
                            onClick={() => handleCreateAttendant(counter.id)}
                            disabled={createAttendantMutation.isPending}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4"
                          >
                            Adicionar
                          </Button>
                          <Button
                            onClick={() => {
                              setShowAttendantForm(null);
                              setAttendantName("");
                            }}
                            variant="outline"
                            size="sm"
                          >
                            <X size={16} />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          onClick={() => setShowAttendantForm(counter.id)}
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                          <Plus size={16} className="mr-2" />
                          Novo Atendente
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })
            ) : (
              <Card className="bg-white rounded-xl shadow-lg p-12 text-center">
                <p className="text-gray-500 text-lg">Crie um guichê para começar</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
