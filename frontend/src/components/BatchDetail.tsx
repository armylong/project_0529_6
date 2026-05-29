import React from 'react';
import { Card, Descriptions, Tag, Table, Button, Space, Statistic, Row, Col, Divider } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { recoveryBatchApi } from '../api';
import { BatchDetail } from '../types';
import dayjs from 'dayjs';

export const BatchDetailComponent: React.FC = () => {
  const { batchNo } = useParams<{ batchNo: string }>();
  const navigate = useNavigate();

  const { data: batchDetail, isLoading } = useQuery<BatchDetail | undefined>({
    queryKey: ['batch-detail', batchNo],
    queryFn: () => batchNo ? recoveryBatchApi.get(batchNo) : undefined,
    enabled: !!batchNo
  });

  if (!batchDetail) return null;

  const { batch, orgs, summary, audits } = batchDetail;

  const getStateColor = (state: string) => {
    const colors: Record<string, string> = {
      draft: 'default',
      pending: 'processing',
      processing: 'warning',
      completed: 'success',
      cancelled: 'error'
    };
    return colors[state] || 'default';
  };

  const orgColumns = [
    {
      title: '组织名称',
      dataIndex: 'legalName',
      key: 'legalName',
      render: (text: string, record: any) => (
        <a onClick={() => navigate(`/orgs/${record.orgSlug}`)}>{text}</a>
      )
    },
    {
      title: '合同潜力',
      dataIndex: 'contractPotential',
      key: 'contractPotential',
      render: (potential: string) => {
        const colors: Record<string, string> = {
          high: 'red',
          medium: 'orange',
          low: 'green'
        };
        return <Tag color={colors[potential]}>{potential.toUpperCase()}</Tag>;
      }
    },
    {
      title: '计费影响',
      dataIndex: 'totalBillingImpact',
      key: 'totalBillingImpact',
      render: (value: number) => `¥${value.toFixed(2)}`
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = {
          active: 'processing',
          expired: 'warning',
          recovered: 'default',
          extended: 'success'
        };
        return <Tag color={colors[status]}>{status}</Tag>;
      }
    }
  ];

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Card title="批次基本信息">
        <Descriptions>
          <Descriptions.Item label="批次号">{batch.batchNo}</Descriptions.Item>
          <Descriptions.Item label="计划日期">
            {dayjs(batch.plannedDate).format('YYYY-MM-DD')}
          </Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={getStateColor(batch.batchState)}>{batch.batchState}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="创建人">{batch.createdBy}</Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {dayjs(batch.createdAt).format('YYYY-MM-DD HH:mm:ss')}
          </Descriptions.Item>
          <Descriptions.Item label="备注">{batch.operatorMemo}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="批次统计">
        <Row gutter={16}>
          <Col span={6}>
            <Statistic title="组织总数" value={summary.totalOrgs} />
          </Col>
          <Col span={6}>
            <Statistic title="高潜力客户" value={summary.highPotentialCount} valueStyle={{ color: '#cf1322' }} />
          </Col>
          <Col span={6}>
            <Statistic title="待执行操作" value={summary.pendingActions} />
          </Col>
          <Col span={6}>
            <Statistic
              title="计费影响"
              value={summary.totalBillingImpact}
              precision={2}
              prefix="¥"
            />
          </Col>
        </Row>
      </Card>

      <Card title="包含组织">
        <Table
          columns={orgColumns}
          dataSource={orgs}
          rowKey="orgSlug"
          loading={isLoading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {batch.batchState === 'pending' && (
        <Card>
          <Space>
            <Button
              type="primary"
              onClick={() => {
                recoveryBatchApi.execute(batch.batchNo, '当前用户');
                navigate('/batches');
              }}
            >
              执行批次
            </Button>
            <Button
              danger
              onClick={() => {
                recoveryBatchApi.cancel(batch.batchNo);
                navigate('/batches');
              }}
            >
              取消批次
            </Button>
          </Space>
        </Card>
      )}
    </Space>
  );
};
