
import 'temporal-polyfill/global';
import { useCalendarApp, ScheduleXCalendar } from '@schedule-x/react';
import {
  createViewDay,
  createViewWeek,
  createViewMonthGrid,
  createViewMonthAgenda,
} from '@schedule-x/calendar';
import { createEventsServicePlugin } from '@schedule-x/events-service';
import '@schedule-x/theme-default/dist/index.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

interface CalendarViewProps {
  timesheets: any[];
}

export default function CalendarView({ timesheets }: CalendarViewProps) {
  const navigate = useNavigate();
  const [eventsService] = useState(() => createEventsServicePlugin());

  // Convert timesheets to Schedule-X events format
  const events = timesheets.map((timesheet) => {
    const startTime = new Date(timesheet.start_time);
    const endTime = new Date(timesheet.end_time);
    
    // Convert to ISO string without Z suffix and add [UTC] timezone
    const isoStart = startTime.toISOString().replace('Z', '[UTC]');
    const isoEnd = endTime.toISOString().replace('Z', '[UTC]');

    return {
      id: timesheet.id.toString(),
      title: `${timesheet.full_name}\n\n${timesheet.note || ''}`,
      start: Temporal.ZonedDateTime.from(isoStart),
      end: Temporal.ZonedDateTime.from(isoEnd),
      description: `Employee: ${timesheet.full_name} | Department: ${timesheet.department || 'N/A'}`,
    };
  });

  const calendar = useCalendarApp({
    views: [
      createViewDay(),
      createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda(),
    ],
    events,
    plugins: [eventsService],
    callbacks: {
      onEventClick(event) {
        // Navigate to timesheet detail on event click
      //  navigate(`/timesheets/${event.id}`);
      },
    },
  });

  useEffect(() => {
    // Load all events into the service
    try {
      eventsService.getAll();
    } catch (error) {
      console.error('Error loading calendar events:', error);
    }
  }, [eventsService, events.length]);

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <ScheduleXCalendar calendarApp={calendar} />
    </div>
  );
}
