import React from 'react';
import { Calendar, Dayjs } from './Calendar';
import { useQuery } from '@tanstack/react-query';
import { trialOrgApi } from '../api';

interface CalendarWidgetProps {
  onDateSelect?: (date: Dayjs) => void;
  onEventSelect?: (event: any) => void;
}

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({
  onDateSelect,
  onEventSelect
}) => {
  const today = new Date();
  const nextMonth = new Date(today);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  const { data: events, isLoading } = useQuery({
    queryKey: ['calendar-events', today, nextMonth],
    queryFn: () => trialOrgApi.getCalendar(
      today.toISOString().split('T')[0],
      nextMonth.toISOString().split('T')[0]
    )
  });

  const eventsByDate = React.useMemo(() => {
    if (!events) return {};
    return events.reduce((acc, event) => {
      if (!acc[event.date]) {
        acc[event.date] = [];
      }
      acc[event.date].push(event);
      return acc;
    }, {} as Record<string, typeof events>);
  }, [events]);

  return (
    <Calendar
      events={eventsByDate}
      onDateSelect={onDateSelect}
      onEventSelect={onEventSelect}
      loading={isLoading}
    />
  );
};
