import { useState, useEffect } from 'react';
import { Check, Crown, Scissors, Calendar, TrendingDown, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  cuts_per_month: number;
  description: string | null;
  is_active: boolean;
}

interface ClientSubscription {
  id: string;
  client_id: string;
  plan_id: string;
  status: string;
  cuts_used_this_month: number;
  current_period_start: string;
  current_period_end: string;
  subscription_plans: SubscriptionPlan;
}

export const SubscriptionPage = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subscription, setSubscription] = useState<ClientSubscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([loadPlans(), loadSubscription()]);
    setLoading(false);
  };

  const loadPlans = async () => {
    const { data, error } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('is_active', true)
      .order('price');

    if (error) {
      console.error('Erro ao carregar planos:', error);
    }

    if (data) {
      console.log('Planos carregados:', data);
      setPlans(data);
    }
  };

  const loadSubscription = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('client_subscriptions')
      .select(`
        *,
        subscription_plans (*)
      `)
      .eq('client_id', user.id)
      .eq('status', 'active')
      .maybeSingle();

    if (!error && data) {
      setSubscription(data as ClientSubscription);
    }
  };

  const handleSubscribe = async (planId: string) => {
    if (!user) {
      alert('Por favor, faz login para subscrever.');
      return;
    }

    if (subscription) {
      alert('Já tens uma assinatura ativa!');
      return;
    }

    const selectedPlan = plans.find(p => p.id === planId);
    if (!selectedPlan) return;

    const { error } = await supabase
      .from('client_subscriptions')
      .insert({
        client_id: user.id,
        plan_id: planId,
        status: 'active',
        cuts_used_this_month: 0,
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });

    if (error) {
      alert('Erro ao criar assinatura. Tenta novamente.');
      console.error(error);
    } else {
      alert(`Assinatura ${selectedPlan.name} ativada com sucesso! Bem-vindo ao clube premium! 🎉`);
      loadSubscription();
    }
  };

  const handleCancelSubscription = async () => {
    if (!subscription) return;

    const confirmed = confirm('Tens a certeza que queres cancelar a tua assinatura?');
    if (!confirmed) return;

    const { error } = await supabase
      .from('client_subscriptions')
      .update({ status: 'cancelled' })
      .eq('id', subscription.id);

    if (error) {
      alert('Erro ao cancelar assinatura. Tenta novamente.');
      console.error(error);
    } else {
      alert('Assinatura cancelada com sucesso.');
      setSubscription(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto text-center py-12">
        <div className="text-xl text-magic-yellow">A carregar...</div>
      </div>
    );
  }

  console.log('Rendering - Plans:', plans.length, 'Subscription:', subscription);

  const calculateSavings = (plan: SubscriptionPlan) => {
    const regularPrice = 15;
    const totalRegular = regularPrice * plan.cuts_per_month;
    const savings = totalRegular - plan.price;
    const savingsPercent = Math.round((savings / totalRegular) * 100);
    return { savings, savingsPercent };
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-magic-gold/20 text-magic-gold px-4 py-2 rounded-full mb-4 border border-magic-gold/50">
          <Crown className="w-5 h-5" />
          <span className="font-semibold">Assinatura Premium</span>
        </div>
        <h1 className="text-5xl font-bold text-magic-gold mb-4">
          Corta Sempre que Quiseres
        </h1>
        <p className="text-xl text-magic-yellow max-w-2xl mx-auto">
          Poupa até 40% com a nossa assinatura mensal. Liberdade total para manteres o teu estilo sempre impecável.
        </p>
      </div>

      {subscription && (
        <div className="bg-gradient-to-br from-magic-gold to-magic-yellow rounded-3xl shadow-2xl shadow-magic-gold/50 p-8 mb-12 text-magic-black border-2 border-magic-gold">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-16 h-16 bg-magic-black/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <Crown className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-2xl font-bold">Assinatura Ativa</h3>
              <p className="text-magic-black/80">{subscription.subscription_plans.name}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-magic-black/10 backdrop-blur-sm rounded-xl p-6 border border-magic-black/20">
              <div className="text-4xl font-bold mb-2">
                {subscription.cuts_used_this_month}/{subscription.subscription_plans.cuts_per_month}
              </div>
              <div className="text-magic-black/80">Cortes este mês</div>
            </div>
            <div className="bg-magic-black/10 backdrop-blur-sm rounded-xl p-6 border border-magic-black/20">
              <div className="text-4xl font-bold mb-2">{subscription.subscription_plans.price}€</div>
              <div className="text-magic-black/80">Mensalidade</div>
            </div>
            <div className="bg-magic-black/10 backdrop-blur-sm rounded-xl p-6 border border-magic-black/20">
              <div className="text-4xl font-bold mb-2">
                {new Date(subscription.current_period_end).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })}
              </div>
              <div className="text-magic-black/80">Renova em</div>
            </div>
          </div>

          <button
            onClick={handleCancelSubscription}
            className="px-6 py-3 bg-magic-black/20 hover:bg-magic-black/30 text-magic-black rounded-lg font-semibold transition-all backdrop-blur-sm border border-magic-black/30"
          >
            Cancelar Assinatura
          </button>
        </div>
      )}

      {!subscription && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {plans.map((plan) => {
            const { savings, savingsPercent } = calculateSavings(plan);
            return (
              <div
                key={plan.id}
                className="relative bg-gray-900 rounded-3xl shadow-xl shadow-magic-gold/20 p-8 border-2 border-magic-gold/50 hover:border-magic-gold transition-all hover:shadow-2xl hover:shadow-magic-gold/30"
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="bg-gradient-to-r from-magic-gold to-magic-yellow text-magic-black px-6 py-2 rounded-full font-bold text-sm shadow-lg">
                    POUPA {savingsPercent}%
                  </div>
                </div>

                <div className="text-center mb-8 pt-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-magic-gold/20 to-magic-yellow/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-10 h-10 text-magic-gold" />
                  </div>
                  <h3 className="text-3xl font-bold text-magic-gold mb-2">{plan.name}</h3>
                  <p className="text-gray-400">{plan.description}</p>
                </div>

                <div className="text-center mb-8">
                  <div className="flex items-end justify-center gap-2 mb-2">
                    <span className="text-6xl font-bold text-magic-gold">{plan.price}€</span>
                    <span className="text-gray-500 text-xl mb-2">/mês</span>
                  </div>
                  <div className="text-green-500 font-semibold">Poupa {savings}€ por mês</div>
                </div>

                <ul className="space-y-4 mb-8">
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-magic-gold/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-magic-gold" />
                    </div>
                    <span className="text-gray-300">
                      <strong>{plan.cuts_per_month} cortes</strong> de cabelo incluídos por mês
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-magic-gold/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-magic-gold" />
                    </div>
                    <span className="text-gray-300">Marcações prioritárias</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-magic-gold/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-magic-gold" />
                    </div>
                    <span className="text-gray-300">Sem taxas de cancelamento</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-magic-gold/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-magic-gold" />
                    </div>
                    <span className="text-gray-300">Pontos de fidelidade duplicados</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-magic-gold/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-magic-gold" />
                    </div>
                    <span className="text-gray-300">Cancela quando quiseres</span>
                  </li>
                </ul>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  className="w-full bg-gradient-to-r from-magic-gold to-magic-yellow hover:from-magic-yellow hover:to-magic-gold text-magic-black py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-magic-gold/50 flex items-center justify-center gap-2"
                >
                  <Crown className="w-5 h-5" />
                  Subscrever Agora
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-gray-900 rounded-3xl p-8 md:p-12 border-2 border-magic-gold/50 shadow-lg shadow-magic-gold/20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-magic-gold mb-4">Porque Escolher a Assinatura?</h2>
          <p className="text-magic-yellow text-lg">Vantagens exclusivas para membros premium</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-magic-gold/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <TrendingDown className="w-8 h-8 text-magic-gold" />
            </div>
            <h3 className="text-xl font-bold text-magic-gold mb-2">Poupa Muito Dinheiro</h3>
            <p className="text-gray-400">
              Até 40% de desconto comparado com cortes individuais. Quanto mais cortas, mais poupas.
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-magic-gold/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-magic-gold" />
            </div>
            <h3 className="text-xl font-bold text-magic-gold mb-2">Flexibilidade Total</h3>
            <p className="text-gray-400">
              Marca quando quiseres, sem compromissos. Cancela a qualquer momento sem penalizações.
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-magic-gold/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Scissors className="w-8 h-8 text-magic-gold" />
            </div>
            <h3 className="text-xl font-bold text-magic-gold mb-2">Estilo Sempre Perfeito</h3>
            <p className="text-gray-400">
              Mantém o teu visual sempre impecável sem te preocupares com custos extra.
            </p>
          </div>
        </div>

        <div className="mt-12 bg-magic-black/50 rounded-2xl p-8 border-2 border-magic-gold/30">
          <h3 className="text-2xl font-bold text-magic-gold mb-6 text-center">Perguntas Frequentes</h3>

          <div className="space-y-6">
            <div>
              <h4 className="font-bold text-magic-gold mb-2">O que acontece se não usar todos os cortes?</h4>
              <p className="text-gray-400">
                Os cortes não utilizados não acumulam para o mês seguinte. Cada mês começa com o número total de cortes incluídos no teu plano.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-magic-gold mb-2">Posso cancelar a qualquer momento?</h4>
              <p className="text-gray-400">
                Sim! Podes cancelar a tua assinatura quando quiseres, sem taxas ou penalizações. A assinatura mantém-se ativa até ao fim do período pago.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-magic-gold mb-2">Como funcionam as marcações?</h4>
              <p className="text-gray-400">
                Como membro premium, tens acesso prioritário às marcações. Basta ligares ou usar o sistema de marcações online como habitualmente.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
