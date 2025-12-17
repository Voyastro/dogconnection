import { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, XCircle, DollarSign, TrendingUp, Calendar, Filter } from 'lucide-react';
import { supabase, type Order, type TrainingModule } from '../../lib/supabase';

export default function PaymentManagement() {
  const [orders, setOrders] = useState<(Order & { module?: TrainingModule })[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<(Order & { module?: TrainingModule })[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    failed: 0,
    revenue: 0,
    averageOrder: 0,
  });

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (filterStatus === 'all') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter(o => o.status === filterStatus));
    }
  }, [orders, filterStatus]);

  const loadOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*, module:training_modules(*)')
      .order('created_at', { ascending: false });

    if (data) {
      setOrders(data);

      const completed = data.filter(o => o.status === 'completed').length;
      const pending = data.filter(o => o.status === 'pending').length;
      const failed = data.filter(o => o.status === 'failed').length;
      const revenue = data
        .filter(o => o.status === 'completed')
        .reduce((sum, o) => sum + o.amount, 0);
      const averageOrder = completed > 0 ? revenue / completed : 0;

      setStats({
        total: data.length,
        completed,
        pending,
        failed,
        revenue,
        averageOrder,
      });
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-emerald-100 p-2 rounded-lg">
          <DollarSign className="w-6 h-6 text-emerald-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Paiements</h2>
          <p className="text-gray-600">Vue d'ensemble des transactions</p>
        </div>
      </div>

      <div className="grid md:grid-cols-5 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-white p-6 rounded-xl border border-blue-200">
          <div className="flex items-center gap-3 mb-2">
            <CreditCard className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">Total commandes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-white p-6 rounded-xl border border-green-200">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-sm text-gray-600">Complétées</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-white p-6 rounded-xl border border-amber-200">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-8 h-8 text-amber-600" />
            <div>
              <p className="text-sm text-gray-600">En attente</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-white p-6 rounded-xl border border-emerald-200">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-8 h-8 text-emerald-600" />
            <div>
              <p className="text-sm text-gray-600">Revenus totaux</p>
              <p className="text-2xl font-bold text-gray-900">{stats.revenue.toFixed(2)}€</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-violet-50 to-white p-6 rounded-xl border border-violet-200">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-8 h-8 text-violet-600" />
            <div>
              <p className="text-sm text-gray-600">Panier moyen</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageOrder.toFixed(2)}€</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <Filter className="w-5 h-5 text-gray-600" />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
        >
          <option value="all">Toutes les commandes</option>
          <option value="completed">Complétées uniquement</option>
          <option value="pending">En attente uniquement</option>
          <option value="failed">Échouées uniquement</option>
        </select>
        <span className="text-sm text-gray-600">
          {filteredOrders.length} commande(s) affichée(s)
        </span>
      </div>

      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {orders.length === 0 ? 'Aucun paiement' : 'Aucun résultat'}
            </h3>
            <p className="text-gray-600">
              {orders.length === 0 ? 'Les paiements apparaîtront ici' : 'Essayez un autre filtre'}
            </p>
          </div>
        ) : (
          filteredOrders.map(order => (
            <div
              key={order.id}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">
                      {order.customer_name}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      order.status === 'completed'
                        ? 'bg-green-100 text-green-700'
                        : order.status === 'pending'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {order.status === 'completed' ? '✓ Complété' : order.status === 'pending' ? '⏳ En attente' : '✗ Échoué'}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-1 flex items-center gap-2">
                    <span className="text-gray-400">✉</span>
                    {order.customer_email}
                  </p>
                  <p className="text-sm text-gray-600 mb-3">
                    Formation: <span className="font-semibold text-gray-900">{order.module?.title}</span>
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(order.created_at).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {order.stripe_payment_id && (
                      <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                        ID: {order.stripe_payment_id.substring(0, 20)}...
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="text-3xl font-bold text-emerald-600">{Number(order.amount).toFixed(2)}€</p>
                  <p className="text-xs text-gray-500 mt-1">Montant</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
