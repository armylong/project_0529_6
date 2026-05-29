import React from 'react';
import { HoldRequestPanel, ImpactStatsPanel } from '../components';

export const HoldRequestsPage: React.FC = () => {
  return (
    <div>
      <ImpactStatsPanel />
      <div style={{ marginTop: 16 }}>
        <HoldRequestPanel />
      </div>
    </div>
  );
};
