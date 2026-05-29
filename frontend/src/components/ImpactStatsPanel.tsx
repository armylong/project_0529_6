import React from 'react';
import { Card, Row, Col, Statistic, Table, Tag } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { trialOrgApi } from '../api';
import { ImpactStats } from '../types';

export const ImpactStatsPanel: React.FC = () => {
  const { data: stats, isLoading } = useQuery<ImpactStats>({
    queryKey: ['impact-stats'],
    queryFn: () => trialOrgApi.getImpactStats()
  });

  if (!stats) return null;

  const featureColumns = [
    {
      title: '功能',
      dataIndex: 'featureKey',
      key: 'featureKey'
    },
    {
      title: '组织数',
      dataIndex: 'orgCount',
      key: 'orgCount'
    },
    {
      title: '总额度',
      dataIndex: 'totalQuota',
      key: 'totalQuota'
    },
    {
      title: '总使用量',
      dataIndex: 'totalUsage',
      key: 'totalUsage'
    },
    {
      title: '计费影响',
      dataIndex: 'billingImpact',
      key: 'billingImpact',
      render: (value: number) => `¥${value.toFixed(2)}`
    }
  ];

  return (
    <div>
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总组织数"
              value={stats.totalOrgs}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="冻结额度"
              value={stats.totalQuotaFrozen}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="计费影响"
              value={stats.totalBillingImpact}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="高潜力客户"
              value={stats.highPotentialCount}
              valueStyle={{ color: '#cf1322' }}
              prefix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="高潜力"
              value={stats.highPotentialCount}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="中潜力"
              value={stats.mediumPotentialCount}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="低潜力"
              value={stats.lowPotentialCount}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="功能分布" style={{ marginTop: 16 }}>
        <Table
          columns={featureColumns}
          dataSource={stats.featureBreakdown}
          rowKey="featureKey"
          loading={isLoading}
          pagination={false}
        />
      </Card>
    </div>
  );
};
