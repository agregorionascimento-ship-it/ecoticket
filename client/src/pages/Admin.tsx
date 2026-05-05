import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Phone } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";

export default function Admin() {
  const [activeTab, setActiveTab] = useState<"call" | "manage">("call");
  const [newCounterName, setNewCounterName] = useState("");
  const [newCounterNumber, setNewCounterNumber] = useState("");
  const [attendantInputs, setAttendantInputs] = useState<Record<number, string>>({});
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
      toast.success("Guiche criado com sucesso!");
      countersQuery.refetch();
    } catch (error) {
      toast.error("Erro ao criar guiche");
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
      toast.success("Próxima senha chamada!");
      countersQuery.refetch();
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 p-8">
      {/* Logo */}
      <div className="flex justify-between items-center mb-12">
        <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-20 w-auto" />
        <h1 className="text-5xl font-bold text-blue-600">Administração</h1>
      </div>

      {/* Abas */}
      <div className="flex gap-4 mb-12">
        <Button
          onClick={() => setActiveTab("call")}
          className={`px-8 py-4 text-2xl font-bold rounded-lg transition ${
            activeTab === "call"
              ? "bg-green-600 hover:bg-green-700 text-white"
              : "bg-gray-300 hover:bg-gray-400 text-gray-800"
          }`}
        >
          📞 Chamar Senhas
        </Button>
        <Button
          onClick={() => setActiveTab("manage")}
          className={`px-8 py-4 text-2xl font-bold rounded-lg transition ${
            activeTab === "manage"
              ? "bg-blue-600 hover:bg-blue-700 text-white"
              : "bg-gray-300 hover:bg-gray-400 text-gray-800"
          }`}
        >
          ⚙️ Gerenciar Guichês
        </Button>
      </div>

      {/* TAB: CHAMAR SENHAS */}
      {activeTab === "call" && (
        <div>
          {/* Exibir última senha chamada */}
          {lastCalledTicket && (
            <Card className="p-8 mb-12 bg-gradient-to-r from-green-100 to-green-50 border-4 border-green-500 rounded-2xl shadow-xl">
              <h2 className="text-3xl font-bold text-green-700 mb-6">✅ Última Senha Chamada</h2>
              <div className="grid grid-cols-3 gap-8">
                <div className="text-center">
                  <p className="text-lg text-gray-600 mb-2">Número da Senha</p>
                  <p className="text-5xl font-bold text-green-600">
                    {lastCalledTicket.displayNumber ||
                      `${lastCalledTicket.type === "normal" ? "N" : "P"}${String(lastCalledTicket.number).padStart(3, "0")}`}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-lg text-gray-600 mb-2">Guichê</p>
                  <p className="text-5xl font-bold text-blue-600">#{lastCalledTicket.counterId}</p>
                </div>
                <div className="text-center">
                  <p className="text-lg text-gray-600 mb-2">Atendente</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {attendantsQuery.data?.find((a) => a.id === lastCalledTicket.attendantId)?.name || "---"}
                  </p>
                </div>
              </div>
            </Card>
          )}

          <div className="mb-8 flex justify-end">
            <Button
              onClick={handleResetTickets}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-xl font-bold rounded-lg"
            >
              🔄 Reiniciar Senhas
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {countersQuery.isLoading ? (
              <div className="col-span-full flex justify-center">
                <Loader2 className="animate-spin" size={48} />
              </div>
            ) : countersQuery.data && countersQuery.data.length > 0 ? (
              countersQuery.data.map((counter) => (
                <Card
                  key={counter.id}
                  className="p-12 bg-white border-4 border-green-400 rounded-3xl shadow-2xl"
                >
                  {/* Cabeçalho */}
                  <h3 className="text-4xl font-bold text-green-600 mb-4">
                    {counter.name}
                  </h3>
                  <p className="text-2xl text-gray-600 mb-8">Guichê #{counter.number}</p>

                  {/* Atendentes */}
                  <div className="space-y-4 mb-8">
                    {getAttendantsForCounter(counter.id).length > 0 ? (
                      getAttendantsForCounter(counter.id).map((attendant) => (
                        <Button
                          key={attendant.id}
                          onClick={() => handleCallNext(counter.id, attendant.id)}
                          className="w-full bg-green-600 hover:bg-green-700 text-white px-8 py-6 text-2xl font-bold rounded-xl flex items-center justify-center gap-3 shadow-lg transform transition hover:scale-105 active:scale-95"
                        >
                          <Phone size={32} />
                          Chamar - {attendant.name}
                        </Button>
                      ))
                    ) : (
                      <p className="text-gray-500 italic text-lg">
                        Nenhum atendente adicionado
                      </p>
                    )}
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-2xl text-gray-600">Nenhum guichê criado ainda</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: GERENCIAR GUICHÊS */}
      {activeTab === "manage" && (
        <div>
          {/* Formulário Criar Guiche */}
          <Card className="p-8 mb-12 bg-white border-2 border-blue-200">
            <h2 className="text-3xl font-bold text-blue-600 mb-6">Criar Novo Guichê</h2>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  Nome do Guichê
                </label>
                <Input
                  value={newCounterName}
                  onChange={(e) => setNewCounterName(e.target.value)}
                  placeholder="Ex: Recepção, Triagem, etc"
                  className="text-lg p-4 border-2 border-gray-300"
                />
              </div>
              <div className="flex-1">
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  Número do Guichê
                </label>
                <Input
                  value={newCounterNumber}
                  onChange={(e) => setNewCounterNumber(e.target.value)}
                  placeholder="Ex: 1, 2, 3"
                  type="number"
                  className="text-lg p-4 border-2 border-gray-300"
                />
              </div>
              <Button
                onClick={handleCreateCounter}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-lg font-bold rounded-lg flex items-center gap-2"
              >
                <Plus size={24} /> Criar Guichê
              </Button>
            </div>
          </Card>

          {/* Lista de Guichês */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {countersQuery.isLoading ? (
              <div className="col-span-full flex justify-center">
                <Loader2 className="animate-spin" size={48} />
              </div>
            ) : countersQuery.data && countersQuery.data.length > 0 ? (
              countersQuery.data.map((counter) => (
                <Card
                  key={counter.id}
                  className="p-8 bg-white border-4 border-orange-300 rounded-2xl shadow-lg"
                >
                  {/* Cabeçalho do Guichê */}
                  <div className="flex justify-between items-center mb-6 pb-4 border-b-2 border-orange-200">
                    <div>
                      <h3 className="text-3xl font-bold text-orange-600">{counter.name}</h3>
                      <p className="text-xl text-gray-600">Guichê #{counter.number}</p>
                    </div>
                    <Button
                      onClick={() => handleDeleteCounter(counter.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                    >
                      <Trash2 size={20} />
                    </Button>
                  </div>

                  {/* Atendentes */}
                  <div className="mb-6">
                    <h4 className="text-2xl font-bold text-gray-800 mb-4">Atendentes:</h4>
                    <div className="space-y-3 mb-6">
                      {getAttendantsForCounter(counter.id).length > 0 ? (
                        getAttendantsForCounter(counter.id).map((attendant) => (
                          <div
                            key={attendant.id}
                            className="flex justify-between items-center bg-blue-50 p-4 rounded-lg border-2 border-blue-200"
                          >
                            <p className="text-xl font-semibold text-gray-800">
                              {attendant.name}
                            </p>
                            <Button
                              onClick={() => handleDeleteAttendant(attendant.id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                            >
                              <Trash2 size={20} />
                            </Button>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 italic">Nenhum atendente adicionado</p>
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
                      className="text-lg p-3 border-2 border-gray-300 flex-1"
                    />
                    <Button
                      onClick={() => handleCreateAttendant(counter.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-lg font-bold rounded-lg flex items-center gap-2"
                    >
                      <Plus size={20} /> Adicionar
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-2xl text-gray-600">Nenhum guichê criado ainda</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
