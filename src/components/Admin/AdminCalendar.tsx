import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, AlertCircle, CheckCircle, Clock, DollarSign, ArrowLeft } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Service {
  id: string;
  name: string;
  color: string;
  price: number;
}

interface Appointment {
  id: string;
  client_id: string;
  service_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  payment_status: string;
  is_subscription_valid: boolean;
  profiles: {
    full_name: string;
    email: string;
    phone: string;
  };
  services: Service;
}

interface AdminCalendarProps {
  onNavigate?: (page: string) => void;
}

export const AdminCalendar = ({ onNavigate }: AdminCalendarProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAppointments();
  }, [currentDate]);

  const loadAppointments = async () => {
    setLoading(true);
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        profiles:client_id(full_name, email, phone),
        services:service_id(id, name, color, price)
      `)
      .gte('appointment_date', startOfMonth.toISOString().split('T')[0])
      .lte('appointment_date', endOfMonth.toISOString().split('T')[0])
      .order('start_time');

    if (!error && data) {
      setAppointments(data as unknown as Appointment[]);
    }
    setLoading(false);
  };

  const handleVerifyPayment = async (appointmentId: string) => {
    const { error } = await supabase
      .from('appointments')
      .update({
        payment_status: 'paid',
        payment_verified_at: new Date().toISOString(),
      })
      .eq('id', appointmentId);

    if (!error) {
      loadAppointments();
    }
  };

  const getAppointmentColor = (appointment: Appointment) => {
    if (appointment.payment_status === 'overdue' || !appointment.is_subscription_valid) {
      return '#EF4444';
    }
    if (appointment.payment_status === 'pending') {
      return '#F59E0B';
    }
    return appointment.services?.color || '#3B82F6';
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getAppointmentsForDate = (date: Date | null) => {
    if (!date) return [];
    const dateStr = date.toISOString().split('T')[0];
    return appointments.filter(apt => apt.appointment_date === dateStr);
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const selectedAppointments = selectedDate ? getAppointmentsForDate(selectedDate) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          {onNavigate && (
            <button
              onClick={() => onNavigate('admin')}
              className="mb-4 flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Voltar ao Dashboard
            </button>
          )}
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Calendário de Agendamentos</h1>
          <p className="text-gray-600">Gestão visual de marcações e pagamentos</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={previousMonth}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-600" />
                </button>
                <h2 className="text-2xl font-bold text-gray-900">
                  {currentDate.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })}
                </h2>
                <button
                  onClick={nextMonth}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-6 h-6 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-2 mb-2">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                  <div key={day} className="text-center font-semibold text-gray-600 text-sm py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {getDaysInMonth().map((day, index) => {
                  const dayAppointments = day ? getAppointmentsForDate(day) : [];
                  const isSelected = selectedDate && day &&
                    day.toDateString() === selectedDate.toDateString();
                  const isToday = day && day.toDateString() === new Date().toDateString();

                  return (
                    <button
                      key={index}
                      onClick={() => day && setSelectedDate(day)}
                      className={`
                        min-h-[80px] p-2 rounded-xl transition-all border-2
                        ${!day ? 'invisible' : ''}
                        ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}
                        ${isToday && !isSelected ? 'bg-blue-50' : 'bg-white'}
                      `}
                      disabled={!day}
                    >
                      {day && (
                        <div>
                          <div className={`text-sm font-semibold mb-1 ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
                            {day.getDate()}
                          </div>
                          <div className="space-y-1">
                            {dayAppointments.slice(0, 3).map((apt) => (
                              <div
                                key={apt.id}
                                className="h-1.5 rounded-full"
                                style={{ backgroundColor: getAppointmentColor(apt) }}
                              />
                            ))}
                            {dayAppointments.length > 3 && (
                              <div className="text-xs text-gray-500 font-medium">
                                +{dayAppointments.length - 3}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-3">Legenda de Cores</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-red-500"></div>
                    <span className="text-sm text-gray-700">Pagamento Vencido</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-amber-500"></div>
                    <span className="text-sm text-gray-700">Pagamento Pendente</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                    <span className="text-sm text-gray-700">Corte (Pago)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-green-500"></div>
                    <span className="text-sm text-gray-700">Barba (Pago)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-orange-500"></div>
                    <span className="text-sm text-gray-700">Combo (Pago)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-pink-500"></div>
                    <span className="text-sm text-gray-700">Sobrancelha (Pago)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {selectedDate
                  ? selectedDate.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' })
                  : 'Seleciona um dia'
                }
              </h3>

              {selectedAppointments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>Sem marcações neste dia</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {selectedAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="p-4 rounded-xl border-2 transition-all hover:shadow-md"
                      style={{
                        borderColor: getAppointmentColor(apt),
                        backgroundColor: `${getAppointmentColor(apt)}08`
                      }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="font-bold text-gray-900">
                            {apt.profiles?.full_name}
                          </div>
                          <div className="text-sm text-gray-600">
                            {apt.profiles?.phone}
                          </div>
                        </div>
                        {apt.payment_status === 'overdue' || !apt.is_subscription_valid ? (
                          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                        ) : apt.payment_status === 'paid' ? (
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                        ) : (
                          <Clock className="w-5 h-5 text-amber-500 flex-shrink-0" />
                        )}
                      </div>

                      <div className="mb-3">
                        <div
                          className="inline-flex items-center gap-2 px-3 py-1 rounded-lg font-semibold text-sm text-white"
                          style={{ backgroundColor: apt.services?.color || '#3B82F6' }}
                        >
                          {apt.services?.name}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm mb-3">
                        <span className="text-gray-600">
                          {apt.start_time} - {apt.end_time}
                        </span>
                        <span className="font-semibold text-gray-900">
                          {apt.services?.price}€
                        </span>
                      </div>

                      {apt.payment_status !== 'paid' && (
                        <button
                          onClick={() => handleVerifyPayment(apt.id)}
                          className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                        >
                          <DollarSign className="w-4 h-4" />
                          Confirmar Pagamento
                        </button>
                      )}

                      {!apt.is_subscription_valid && (
                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                          <div className="text-xs text-red-700 font-semibold">
                            ⚠️ Assinatura vencida
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
