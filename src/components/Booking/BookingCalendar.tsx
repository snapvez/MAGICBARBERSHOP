import { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Service {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number;
  points_reward: number;
}

export const BookingCalendar = () => {
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [hasValidSubscription, setHasValidSubscription] = useState(false);
  const [subscriptionChecked, setSubscriptionChecked] = useState(false);

  useEffect(() => {
    loadServices();
    checkSubscription();
  }, [user]);

  const checkSubscription = async () => {
    if (!user) {
      setSubscriptionChecked(true);
      return;
    }

    const { data } = await supabase
      .from('client_subscriptions')
      .select('*')
      .eq('client_id', user.id)
      .eq('status', 'active')
      .gt('current_period_end', new Date().toISOString())
      .gt('next_payment_due', new Date().toISOString())
      .maybeSingle();

    setHasValidSubscription(!!data);
    setSubscriptionChecked(true);
  };

  const loadServices = async () => {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('price');

    if (!error && data) {
      setServices(data);
    }
  };

  const getAvailableTimes = () => {
    const times = [];
    for (let hour = 9; hour < 19; hour++) {
      times.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 18) {
        times.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return times;
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const handleBooking = async () => {
    if (!user) {
      alert('Por favor, faz login para agendar.');
      return;
    }

    if (!selectedService || !selectedDate || !selectedTime) {
      alert('Por favor, seleciona o serviço, data e hora.');
      return;
    }

    setLoading(true);

    const endTime = new Date(`${selectedDate}T${selectedTime}`);
    endTime.setMinutes(endTime.getMinutes() + selectedService.duration_minutes);
    const endTimeStr = endTime.toTimeString().slice(0, 5);

    const { error } = await supabase
      .from('appointments')
      .insert({
        client_id: user.id,
        service_id: selectedService.id,
        appointment_date: selectedDate,
        start_time: selectedTime,
        end_time: endTimeStr,
        status: 'pending',
        notes: notes || null,
        points_earned: 0,
      });

    setLoading(false);

    if (error) {
      console.error(error);
      alert('Erro ao criar marcação. Tenta novamente.');
    } else {
      setSuccess(true);
      if (!hasValidSubscription) {
        alert('Atenção: Como não tens assinatura ativa, esta marcação ficará pendente de pagamento. O barbeiro irá contactar-te para confirmar o pagamento.');
      }
      setTimeout(() => {
        setSuccess(false);
        setSelectedService(null);
        setSelectedDate('');
        setSelectedTime('');
        setNotes('');
      }, 3000);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-gradient-to-br from-magic-black to-gray-900 rounded-3xl shadow-2xl shadow-magic-gold/30 p-12 text-center border-2 border-magic-gold">
          <div className="w-20 h-20 bg-magic-gold rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-magic-black" />
          </div>
          <h2 className="text-4xl font-bold text-magic-gold mb-4">Marcação Criada!</h2>
          <p className="text-xl text-magic-yellow mb-2">
            A tua marcação foi registada com sucesso.
          </p>
          <p className="text-lg text-gray-400">
            Entraremos em contacto em breve para confirmação.
          </p>
        </div>
      </div>
    );
  }

  if (selectedService) {
    return (
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => setSelectedService(null)}
          className="mb-6 text-magic-gold hover:text-magic-yellow font-semibold"
        >
          ← Voltar aos serviços
        </button>

        <div className="bg-gray-900 rounded-3xl shadow-2xl shadow-magic-gold/20 overflow-hidden border-2 border-magic-gold/50">
          <div className="bg-gradient-to-r from-magic-black to-gray-900 p-8 text-white border-b-2 border-magic-gold/50">
            <h2 className="text-3xl font-bold mb-2 text-magic-gold">{selectedService.name}</h2>
            <p className="text-magic-yellow mb-4">{selectedService.description}</p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>{selectedService.duration_minutes} minutos</span>
              </div>
              <div className="text-2xl font-bold text-magic-gold">{selectedService.price}€</div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            {subscriptionChecked && !hasValidSubscription && (
              <div className="bg-amber-900/20 border-2 border-amber-500/50 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-amber-400 mb-1">
                    Sem Assinatura Ativa
                  </div>
                  <div className="text-sm text-amber-300">
                    Esta marcação ficará pendente de confirmação de pagamento. Poupa até 40% com uma assinatura mensal!
                  </div>
                </div>
              </div>
            )}

            {subscriptionChecked && hasValidSubscription && (
              <div className="bg-green-900/20 border-2 border-green-500/50 rounded-xl p-4 flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-green-400 mb-1">
                    Assinatura Ativa ✨
                  </div>
                  <div className="text-sm text-green-300">
                    Esta marcação está coberta pela tua assinatura premium!
                  </div>
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-magic-gold mb-3">
                Seleciona a Data
              </label>
              <input
                type="date"
                min={getMinDate()}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 bg-magic-black border-2 border-magic-gold/50 rounded-xl focus:ring-2 focus:ring-magic-gold focus:border-magic-gold transition-all text-lg text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-magic-gold mb-3">
                Seleciona a Hora
              </label>
              <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                {getAvailableTimes().map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`py-3 px-2 rounded-lg font-semibold transition-all ${
                      selectedTime === time
                        ? 'bg-magic-gold text-magic-black shadow-lg shadow-magic-gold/50 scale-105'
                        : 'bg-gray-800 text-magic-yellow hover:bg-gray-700 border border-magic-gold/30'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-magic-gold mb-3">
                Notas (opcional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Algum pedido especial ou preferência?"
                rows={3}
                className="w-full px-4 py-3 bg-magic-black border-2 border-magic-gold/50 rounded-xl focus:ring-2 focus:ring-magic-gold focus:border-magic-gold transition-all resize-none text-white"
              />
            </div>

            <button
              onClick={handleBooking}
              disabled={loading || !selectedDate || !selectedTime}
              className="w-full bg-gradient-to-r from-magic-gold to-magic-yellow hover:from-magic-yellow hover:to-magic-gold text-magic-black py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg shadow-magic-gold/50 flex items-center justify-center gap-2"
            >
              {loading ? (
                'A criar marcação...'
              ) : (
                <>
                  <Calendar className="w-5 h-5" />
                  Confirmar Marcação
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-magic-gold mb-4">Agendar Serviço</h2>
        <p className="text-magic-yellow text-lg">Escolhe o teu serviço e agenda online em segundos</p>
      </div>

      <div className="bg-gray-900 rounded-2xl shadow-lg shadow-magic-gold/20 p-8 border-2 border-magic-gold/50">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <div
              key={service.id}
              className="p-6 rounded-xl border-2 border-magic-gold/30 hover:border-magic-gold hover:shadow-xl hover:shadow-magic-gold/30 transition-all bg-magic-black"
            >
              <h4 className="font-bold text-xl text-magic-gold mb-3">{service.name}</h4>
              <p className="text-sm text-gray-400 mb-6 min-h-[3rem]">{service.description}</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm text-magic-yellow">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{service.duration_minutes} min</span>
                  </div>
                  <div className="text-2xl font-bold text-magic-gold">{service.price}€</div>
                </div>
                <button
                  onClick={() => setSelectedService(service)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-magic-gold to-magic-yellow hover:from-magic-yellow hover:to-magic-gold text-magic-black rounded-lg font-semibold transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-magic-gold/50"
                >
                  Agendar Agora
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-gradient-to-br from-gray-800 to-magic-black rounded-xl p-8 text-center border-2 border-magic-gold/50">
          <h3 className="text-2xl font-bold text-magic-gold mb-4">Dúvidas?</h3>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Preferes marcar por telefone? Liga-nos! Estamos disponíveis de segunda a sábado, das 9h às 19h.
          </p>
          <a
            href="tel:+351912345678"
            className="inline-flex items-center gap-2 px-8 py-4 bg-magic-gold hover:bg-magic-yellow text-magic-black rounded-xl font-bold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-magic-gold/50"
          >
            <Clock className="w-6 h-6" />
            +351 912 345 678
          </a>
        </div>
      </div>
    </div>
  );
};
