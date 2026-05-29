import React from 'react';
import { Card, Timeline, Tag, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { auditApi } from '../api';
import { AuditTimelineItem } from '../types';
import dayjs from 'dayjs';

const { Text } = Typography;

export const AuditTimelineComponent: React.FC = () => {
  const { data: timeline, isLoading } = useQuery<AuditTimelineItem[]>({
    queryKey: ['audit-timeline'],
    queryFn: () => auditApi.getRecent(20)
  });

  const getActionColor = (actionType: string) => {
    const colors: Record<string, string> = {
      freeze: 'red',
      recover: 'blue',
      extend: 'green'
    };
    return colors[actionType] || 'default';
  };

  const getActionText = (actionType: string) => {
    const texts: Record<string, string> = {
      freeze: '冻结',
      recover: '回收',
      extend: '延长'
    };
    return texts[actionType] || actionType;
  };

  if (!timeline || timeline.length === 0) {
    return (
      <Card title="审计时间线">
        <Text type="secondary">暂无审计记录</Text>
      </Card>
    );
  }

  return (
    <Card title="审计时间线">
      <Timeline
        items={timeline.map((item) => ({
          color: getActionColor(item.actionType),
          children: (
            <div>
              <div>
                <Tag color={getActionColor(item.actionType)}>
                  {getActionText(item.actionType)}
                </Tag>
                <Text strong>{item.orgName}</Text>
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  {item.featureKey}
                </Text>
              </div>
              <div style={{ marginTop: 4 }}>
                <Text type="secondary">
                  额度: {item.beforeQuota} → {item.afterQuota}
                </Text>
              </div>
              <div style={{ marginTop: 4 }}>
                <Text type="secondary">
                  {item.operator} · {dayjs(item.actionAt).format('YYYY-MM-DD HH:mm:ss')}
                </Text>
              </div>
              {item.memo && (
                <div style={{ marginTop: 4 }}>
                  <Text type="secondary" italic>{item.memo}</Text>
                </div>
              )}
            </div>
          )
        }))}
      />
    </Card>
  );
};
