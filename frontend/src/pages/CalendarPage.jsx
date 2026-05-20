import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { appointmentService } from '../services/appointmentService';
import Modal from '../components/ui/Modal';
import StatusBadge from '../components/ui/StatusBadge';
import Card from '../components/ui/Card';
import { CardSkeleton } from '../components/ui/Skeleton';

const COLORS = {
  Scheduled: '#e60000',
  Completed: '#16a34a',
  Cancelled: '#bebebe',
  InProgress: '#25282b',
};

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const calendarRef = useRef(null);

  const fetchAppointments = async () => {
    try {
      const { data } = await appointmentService.getAll({ page: 1, pageSize: 500 });
      const mapped = data.items.map(apt => ({
        id: String(apt.id),
        title: `${apt.patientName} — Dr. ${apt.doctorName}`,
        start: `${apt.appointmentDate?.split('T')[0]}T${apt.startTime}`,
        end: `${apt.appointmentDate?.split('T')[0]}T${apt.endTime}`,
        backgroundColor: COLORS[apt.status] || '#bebebe',
        borderColor: 'transparent',
        textColor: '#fff',
        extendedProps: { ...apt },
        classNames: ['rounded-[4px]', 'text-xs', 'px-1', 'cursor-pointer'],
      }));
      setEvents(mapped);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleEventClick = (info) => {
    setSelectedEvent(info.event.extendedProps);
  };

  if (loading) return (
    <div className="space-y-4">
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Appointment Calendar</h1>
        <p className="text-[#7e7e7e] text-sm mt-1">View and manage appointments visually</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <div className="[&_.fc-toolbar-title]:text-[#25282b] [&_.fc-toolbar-title]:font-bold [&_.fc-button]:!rounded-[60px] [&_.fc-button]:!bg-[#e60000] [&_.fc-button]:!border-none [&_.fc-button]:!text-white [&_.fc-button]:!text-sm [&_.fc-button]:!px-4 [&_.fc-button]:!py-1.5 [&_.fc-button-primary]:!bg-[#e60000] [&_.fc-button-primary]:!border-[#e60000] [&_.fc-button-primary:not(:disabled):hover]:!bg-[#cc0000] [&_.fc-button-primary:not(:disabled):active]:!bg-[#cc0000] [&_.fc-button-primary:disabled]:!opacity-50 [&_.fc-today-button]:!bg-[#25282b] [&_.fc-today-button]:!rounded-[60px] [&_.fc-daygrid-day-number]:text-[#25282b] [&_.fc-col-header-cell-cushion]:!text-[#7e7e7e] [&_.fc-day-today]:!bg-[#fff0f0] [&_.fc-scrollgrid]:!border-[#e5e5e5] [&_.fc-theme-standard]:!border-[#e5e5e5] [&_.fc-theme-standard\\.fc-scrollgrid]:!border-[#e5e5e5] [&_.fc-theme-standard\\.fc-list]:!border-[#e5e5e5] [&_.fc-event]:!rounded-[4px] [&_.fc-event]:!text-xs [&_.fc-event]:!px-1 [&_.fc-event]:!cursor-pointer">
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
              events={events}
              eventClick={handleEventClick}
              height="auto"
              slotMinTime="07:00:00"
              slotMaxTime="20:00:00"
              allDaySlot={false}
            />
          </div>
        </Card>
      </motion.div>

      <Modal isOpen={!!selectedEvent} onClose={() => setSelectedEvent(null)} title="Appointment Details" size="md">
        {selectedEvent && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#7e7e7e] font-medium">Patient</p>
                <p className="text-sm text-[#25282b] font-medium">{selectedEvent.patientName}</p>
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e] font-medium">Doctor</p>
                <p className="text-sm text-[#25282b] font-medium">{selectedEvent.doctorName}</p>
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e] font-medium">Date</p>
                <p className="text-sm text-[#25282b]">{new Date(selectedEvent.appointmentDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e] font-medium">Time</p>
                <p className="text-sm text-[#25282b]">{selectedEvent.startTime} — {selectedEvent.endTime}</p>
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e] font-medium">Status</p>
                <StatusBadge status={selectedEvent.status} />
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e] font-medium">Reason</p>
                <p className="text-sm text-[#25282b]">{selectedEvent.reason || '—'}</p>
              </div>
            </div>
            {selectedEvent.notes && (
              <div>
                <p className="text-xs text-[#7e7e7e] font-medium">Notes</p>
                <p className="text-sm text-[#25282b] mt-0.5">{selectedEvent.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
