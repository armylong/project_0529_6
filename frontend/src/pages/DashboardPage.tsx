import React from 'react';
import { Row, Col } from 'antd';
import { CalendarWidget, ImpactStatsPanel, AuditTimelineComponent, HoldRequestPanel } from '../components';
import { useNavigate } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const handleEventSelect = (event: any) => {
    if (event.orgSlug) {
      navigate(`/orgs/${event.orgSlug}`);
    }
  };

  return (
    <div>
      <Row gutter={16}>
        <Col span={16}>
          <CalendarWidget onEventSelect={handleEventSelect} />
        </Col>
        <Col span={8}>
          <AuditTimelineComponent />
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={24}>
          <ImpactStatsPanel />
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={24}>
          <HoldRequestPanel />
        </Col>
      </Row>
    </div>
  );
};
