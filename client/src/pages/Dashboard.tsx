import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Loader2 } from "lucide-react";

const ECOTICKET_LOGO = "/manus-storage/ecoticket-logo_1b230751.jpeg";

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const statsQuery = trpc.tickets.getStats.useQuery({});

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      try {
        const data = await statsQuery.refetch();
        setStats(data.data);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
    const interval = setInterval(loadStats, 10000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  const pieData = [
    { name: "Normal", value: stats?.normalTickets || 0 },
    { name: "Preferencial", value: stats?.preferentialTickets || 0 },
  ];

  const COLORS = ["#0066CC", "#FF8C42"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-orange-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <img src={ECOTICKET_LOGO} alt="EcoTicket" className="h-16 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-blue-600">Dashboard</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600">
            <div className="text-gray-600 text-sm">Total de Senhas</div>
            <div className="text-4xl font-bold text-blue-600">{stats?.totalTickets || 0}</div>
          </Card>

          <Card className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600">
            <div className="text-gray-600 text-sm">Senhas Atendidas</div>
            <div className="text-4xl font-bold text-green-600">{stats?.servedTickets || 0}</div>
          </Card>

          <Card className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-600">
            <div className="text-gray-600 text-sm">Tempo Medio (s)</div>
            <div className="text-4xl font-bold text-orange-600">{stats?.avgServiceTime || 0}</div>
          </Card>

          <Card className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-600">
            <div className="text-gray-600 text-sm">Taxa de Atendimento</div>
            <div className="text-4xl font-bold text-purple-600">
              {stats?.totalTickets > 0 ? Math.round((stats?.servedTickets / stats?.totalTickets) * 100) : 0}%
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Distribuicao de Senhas</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Resumo do Dia</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Senhas Normais:</span>
                <span className="text-2xl font-bold text-blue-600">{stats?.normalTickets || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Senhas Preferenciais:</span>
                <span className="text-2xl font-bold text-green-600">{stats?.preferentialTickets || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Senhas Atendidas:</span>
                <span className="text-2xl font-bold text-orange-600">{stats?.servedTickets || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Senhas Aguardando:</span>
                <span className="text-2xl font-bold text-purple-600">{(stats?.totalTickets || 0) - (stats?.servedTickets || 0)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
