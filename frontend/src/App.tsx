import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MainLayout } from './layouts/MainLayout';
import {
  DashboardPage,
  BatchesPage,
  BatchDetailPage,
  OrgDetailPage,
  HoldRequestsPage,
  AuditsPage
} from './pages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={zhCN}>
        <BrowserRouter>
          <MainLayout>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/batches" element={<BatchesPage />} />
              <Route path="/batches/:batchNo" element={<BatchDetailPage />} />
              <Route path="/orgs/:orgSlug" element={<OrgDetailPage />} />
              <Route path="/hold-requests" element={<HoldRequestsPage />} />
              <Route path="/audits" element={<AuditsPage />} />
            </Routes>
          </MainLayout>
        </BrowserRouter>
      </ConfigProvider>
    </QueryClientProvider>
  );
};
