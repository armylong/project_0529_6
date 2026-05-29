import React, { useState } from 'react';
import { Calendar as AntCalendar, Badge, Card, List, Modal, Tag } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

interface CalendarEvent {
  date: string;
  orgSlug: string;
  orgName: string;
  eventType: 'trial_end' | 'hold_expiry' | 'batch_execution';
  batchNo?: string;
  status: string;
}

interface CalendarProps {
  events: Record<string, CalendarEvent[]>;
  onDateSelect?: (date: Dayjs) => void;
  onEventSelect?: (event: CalendarEvent) => void;
  loading?: boolean;
}

export const Calendar: React.FC<CalendarProps> = ({
  events,
  onDateSelect,
  onEventSelect,
  loading
}) => {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedEvents, setSelectedEvents] = useState<CalendarEvent[]>([]);

  const getEventTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      trial_end: 'red',
      hold_expiry: 'orange',
      batch_execution: 'blue'
    };
    return colors[type] || 'default';
  };

  const getEventTypeText = (type: string) => {
    const texts: Record<string, string> = {
      trial_end: '试用到期',
      hold_expiry: '暂缓到期',
      batch_execution: '批次执行'
    };
    return texts[type] || type;
  };

  const dateCellRender = (date: Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD');
    const dayEvents = events[dateStr] || [];

    if (dayEvents.length === 0) return null;

    return (
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {dayEvents.slice(0, 2).map((event, index) => (
          <li key={index} style={{ marginBottom: 2 }}>
            <Badge
              color={getEventTypeColor(event.eventType)}
              text={
                <span style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {event.orgName}
                </span>
              }
            />
          </li>
        ))}
        {dayEvents.length > 2 && (
          <li>
            <Badge color="gray" text={`+${dayEvents.length - 2} 更多`} />
          </li>
        )}
      </ul>
    );
  };

  const handleSelect = (date: Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD');
    const dayEvents = events[dateStr] || [];

    if (dayEvents.length > 0) {
      setSelectedEvents(dayEvents);
      setModalVisible(true);
    }

    setSelectedDate(date);
    onDateSelect?.(date);
  };

  return (
    <>
      <Card title="试用账户日历" loading={loading}>
        <AntCalendar
          cellRender={(date) => dateCellRender(date)}
          onSelect={handleSelect}
        />
      </Card>

      <Modal
        title={`${selectedDate.format('YYYY-MM-DD')} 事件`}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <List
          dataSource={selectedEvents}
          renderItem={(event) => (
            <List.Item
              onClick={() => onEventSelect?.(event)}
              style={{ cursor: 'pointer' }}
            >
              <List.Item.Meta
                avatar={
                  <Tag color={getEventTypeColor(event.eventType)}>
                    {getEventTypeText(event.eventType)}
                  </Tag>
                }
                title={event.orgName}
                description={
                  <>
                    <div>状态: {event.status}</div>
                    {event.batchNo && <div>批次: {event.batchNo}</div>}
                  </>
                }
              />
            </List.Item>
          )}
        />
      </Modal>
    </>
  );
};
