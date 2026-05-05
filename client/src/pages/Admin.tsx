import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Edit2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";

export default function Admin() {
  const [activeTab, setActiveTab] = useState("counters");
  const [counterName, setCounterName] = useState("");
  const [counterNumber, setCounterNumber] = useState("");
  const [attendantName, setAttendantName] = useState("");
  const [selectedCounterId, setSelectedCounterId] = useState("");

  const countersQuery = trpc.counters.list.useQuery();
  const attendantsQuery = trpc.attendants.list.useQuery();
  const resetTicketsMutation = trpc.tickets.reset.useMutation();
  const createCounterMutation = trpc.counters.create.useMutation();
  const createAttendantMutation = trpc.attendants.create.useMutation();
  const deleteCounterMutation = trpc.counters.delete.useMutation();
  const deleteAttendantMutation = trpc.attendants.delete.useMutation();
  const callNextMutation = trpc.tickets.callNext.useMutation();
  const recallMutation = trpc.tickets.recall.useMutation();
  const calledTicketsQuery = trpc.tickets.getCalled.useQuery();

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

  const handleCreateAttendant = async () => {
    if (!attendantName || !selectedCounterId) {
      toast.error("Preencha todos os campos");
      return;
    }
    try {
      await createAttendantMutation.mutateAsync({
        name: attendantName,
        counterId: parseInt(selectedCounterId),
      });
      setAttendantName("");
      setSelectedCounterId("");
      toast.success("Atendente criado com sucesso!");
      attendantsQuery.refetch();
    } catch (error) {
      toast.error("Erro ao criar atendente");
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Logo EcoTicket */}
        <div className="mb-8 flex items-center gap-4">
          <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-16 w-auto" />
          <h1 className="text-3xl font-bold text-blue-600">EcoTicket - Administração</h1>
        </div>

        <div className="flex gap-4 mb-8">
          <Button
            onClick={() => setActiveTab("counters")}
            className={`px-6 py-2 rounded-lg font-semibold ${
              activeTab === "counters"
                ? "bg-blue-600 text-white"
                : "bg-white text-blue-600 border-2 border-blue-600"
            }`}
          >
            Guiches
          </Button>
          <Button
            onClick={() => setActiveTab("attendants")}
            className={`px-6 py-2 rounded-lg font-semibold ${
              activeTab === "attendants"
                ? "bg-green-600 text-white"
                : "bg-white text-green-600 border-2 border-green-600"
            }`}
          >
            Atendentes
          </Button>
          <Button
            onClick={() => setActiveTab("call")}
            className={`px-6 py-2 rounded-lg font-semibold ${
              activeTab === "call"
                ? "bg-purple-600 text-white"
                : "bg-white text-purple-600 border-2 border-purple-600"
            }`}
          >
            Chamar Senha
          </Button>
          <Button
            onClick={() => setActiveTab("recall")}
            className={`px-6 py-2 rounded-lg font-semibold ${
              activeTab === "recall"
                ? "bg-red-600 text-white"
                : "bg-white text-red-600 border-2 border-red-600"
            }`}
          >
            Rechamar Senha
          </Button>
          <Button
            onClick={() => setActiveTab("dashboard")}
            className={`px-6 py-2 rounded-lg font-semibold ${
              activeTab === "dashboard"
                ? "bg-purple-600 text-white"
                : "bg-white text-purple-600 border-2 border-purple-600"
            }`}
          >
            Dashboard
          </Button>
          <Button
            onClick={() => setActiveTab("settings")}
            className={`px-6 py-2 rounded-lg font-semibold ${
              activeTab === "settings"
                ? "bg-orange-600 text-white"
                : "bg-white text-orange-600 border-2 border-orange-600"
            }`}
          >
            Configuracoes
          </Button>
        </div>

        {activeTab === "counters" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-blue-600 mb-4">Novo Guiche</h2>
              <div className="space-y-4">
                <Input
                  placeholder="Numero do guiche"
                  type="number"
                  value={counterNumber}
                  onChange={(e) => setCounterNumber(e.target.value)}
                  className="border-2 border-blue-300"
                />
                <Input
                  placeholder="Nome do guiche"
                  value={counterName}
                  onChange={(e) => setCounterName(e.target.value)}
                  className="border-2 border-blue-300"
                />
                <Button
                  onClick={handleCreateCounter}
                  disabled={createCounterMutation.isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {createCounterMutation.isPending ? <Loader2 className="animate-spin mr-2" /> : <Plus className="mr-2" />}
                  Criar Guiche
                </Button>
              </div>
            </Card>

            <Card className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-blue-600 mb-4">Guiches</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {countersQuery.data?.map((counter) => (
                  <div key={counter.id} className="flex justify-between items-center bg-blue-50 p-3 rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-800">Guiche {counter.number}</div>
                      <div className="text-sm text-gray-600">{counter.name}</div>
                    </div>
                    <Button
                      onClick={() => handleDeleteCounter(counter.id)}
                      variant="ghost"
                      className="text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={18} />
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === "attendants" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-green-600 mb-4">Novo Atendente</h2>
              <div className="space-y-4">
                <Input
                  placeholder="Nome do atendente"
                  value={attendantName}
                  onChange={(e) => setAttendantName(e.target.value)}
                  className="border-2 border-green-300"
                />
                <select
                  value={selectedCounterId}
                  onChange={(e) => setSelectedCounterId(e.target.value)}
                  className="w-full p-2 border-2 border-green-300 rounded-lg"
                >
                  <option value="">Selecione um guiche</option>
                  {countersQuery.data?.map((counter) => (
                    <option key={counter.id} value={counter.id}>
                      Guiche {counter.number} - {counter.name}
                    </option>
                  ))}
                </select>
                <Button
                  onClick={handleCreateAttendant}
                  disabled={createAttendantMutation.isPending}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  {createAttendantMutation.isPending ? <Loader2 className="animate-spin mr-2" /> : <Plus className="mr-2" />}
                  Criar Atendente
                </Button>
              </div>
            </Card>

            <Card className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-green-600 mb-4">Atendentes</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {attendantsQuery.data?.map((attendant) => (
                  <div key={attendant.id} className="flex justify-between items-center bg-green-50 p-3 rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-800">{attendant.name}</div>
                      <div className="text-sm text-gray-600">Guiche {attendant.counterId}</div>
                    </div>
                    <Button
                      onClick={() => handleDeleteAttendant(attendant.id)}
                      variant="ghost"
                      className="text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={18} />
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === "call" && (
          <Card className="bg-white rounded-xl shadow-lg p-6 max-w-md">
            <h2 className="text-2xl font-bold text-purple-600 mb-6">Chamar Proxima Senha</h2>
            <div className="space-y-4">
              <select
                value={selectedCounterId}
                onChange={(e) => setSelectedCounterId(e.target.value)}
                className="w-full p-2 border-2 border-purple-300 rounded-lg"
              >
                <option value="">Selecione um guiche</option>
                {countersQuery.data?.map((counter) => (
                  <option key={counter.id} value={counter.id}>
                    Guiche {counter.number} - {counter.name}
                  </option>
                ))}
              </select>
              <Button
                onClick={() => {
                  if (selectedCounterId) {
                    const attendant = attendantsQuery.data?.find(
                      (a) => a.counterId === parseInt(selectedCounterId)
                    );
                    if (!attendant) {
                      toast.error("Este guiche nao tem atendente associado");
                      return;
                    }
                    callNextMutation.mutate(
                      { counterId: parseInt(selectedCounterId), attendantId: attendant.id },
                      {
                        onSuccess: () => {
                          toast.success("Proxima senha chamada!");
                        },
                        onError: () => {
                          toast.error("Erro ao chamar proxima senha");
                        },
                      }
                    );
                  }
                }}
                disabled={callNextMutation.isPending || !selectedCounterId}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg"
              >
                {callNextMutation.isPending ? <Loader2 className="animate-spin mr-2" /> : null}
                Chamar Proxima
              </Button>
            </div>
          </Card>
        )}

        {activeTab === "recall" && (
          <Card className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-red-600 mb-6">Rechamar Senha</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {calledTicketsQuery.data?.length === 0 ? (
                <p className="text-gray-600 text-center py-8">Nenhuma senha chamada para rechamar</p>
              ) : (
                calledTicketsQuery.data?.map((ticket) => (
                  <div key={ticket.id} className="flex justify-between items-center bg-red-50 p-3 rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-800">Senha {ticket.number}</div>
                      <div className="text-sm text-gray-600">{ticket.type === "normal" ? "Normal" : "Preferencial"}</div>
                    </div>
                    <Button
                      onClick={() => {
                        const attendant = attendantsQuery.data?.find(
                          (a) => a.counterId === parseInt(selectedCounterId)
                        );
                        if (!attendant) {
                          toast.error("Selecione um guiche com atendente");
                          return;
                        }
                        recallMutation.mutate(
                          { ticketId: ticket.id, counterId: parseInt(selectedCounterId), attendantId: attendant.id },
                          {
                            onSuccess: () => {
                              toast.success("Senha rechamada!");
                              calledTicketsQuery.refetch();
                            },
                            onError: () => {
                              toast.error("Erro ao rechamar senha");
                            },
                          }
                        );
                      }}
                      disabled={recallMutation.isPending || !selectedCounterId}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      {recallMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : "Rechamar"}
                    </Button>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Selecione o guiche:</label>
              <select
                value={selectedCounterId}
                onChange={(e) => setSelectedCounterId(e.target.value)}
                className="w-full p-2 border-2 border-red-300 rounded-lg"
              >
                <option value="">Selecione um guiche</option>
                {countersQuery.data?.map((counter) => (
                  <option key={counter.id} value={counter.id}>
                    Guiche {counter.number} - {counter.name}
                  </option>
                ))}
              </select>
            </div>
          </Card>
        )}

        {activeTab === "dashboard" && (
          <Card className="bg-white rounded-xl shadow-lg p-6 w-full">
            <h2 className="text-2xl font-bold text-purple-600 mb-6">Dashboard de Estatísticas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Total de Senhas</p>
                <p className="text-3xl font-bold text-blue-600">--</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Senhas Normais</p>
                <p className="text-3xl font-bold text-green-600">--</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Senhas Preferenciais</p>
                <p className="text-3xl font-bold text-orange-600">--</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Tempo Médio (s)</p>
                <p className="text-3xl font-bold text-purple-600">--</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-6 text-center">Dashboard completo disponível em tela separada</p>
          </Card>
        )}

        {activeTab === "settings" && (
          <Card className="bg-white rounded-xl shadow-lg p-6 max-w-md">
            <h2 className="text-2xl font-bold text-orange-600 mb-6">Configuracoes</h2>
            <Button
              onClick={handleResetTickets}
              disabled={resetTicketsMutation.isPending}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-6 text-lg"
            >
              {resetTicketsMutation.isPending ? <Loader2 className="animate-spin mr-2" /> : null}
              Reiniciar Senhas
            </Button>
            <p className="text-sm text-gray-600 mt-4 text-center">
              As senhas serao reiniciadas automaticamente todos os dias as 00:00
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
