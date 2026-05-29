import React from 'react';
import { AuditTimelineComponent, ImpactStatsPanel } from '../components';

export const AuditsPage: React.FC = () => {
  return (
    <div>
      <ImpactStatsPanel />
      <div style={{ marginTop: 16 }}>
        <AuditTimelineComponent />
      </div>
    </div>
  );
};
