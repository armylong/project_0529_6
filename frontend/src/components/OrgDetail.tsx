import React from 'react';
import { Card, Descriptions, Tag, Table, Statistic, Row, Col, Progress } from 'antd';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { trialOrgApi } from '../api';
import { OrgDetail } from '../types';
import dayjs from 'dayjs';

export const OrgDetailComponent: React.FC = () => {
  const { orgSlug } = useParams<{ orgSlug: string }>();

  const { data: orgDetail, isLoading } = useQuery<OrgDetail | undefined>({
    queryKey: ['org-detail', orgSlug],
    queryFn: () => orgSlug ? trialOrgApi.get(orgSlug) : undefined,
    enabled: !!orgSlug
  });

  if (!orgDetail) return null;

  const { org, quotas, holdRequests, audits } = orgDetail;

  const getPotentialColor = (potential: string) => {
    const colors: Record<string, string> = {
      high: 'red',
      medium: 'orange',
      low: 'green'
    };
    return colors[potential] || 'default';
  };

  const quotaColumns = [
    {
      title: '功能',
      dataIndex: 'featureKey',
      key: 'featureKey'
    },
    {
      title: '额度上限',
      dataIndex: 'quotaCap',
      key: 'quotaCap',
      render: (value: number, record: any) => `${value} ${record.unitName}`
    },
    {
      title: '当前使用',
      dataIndex: 'usageNow',
      key: 'usageNow',
      render: (value: number, record: any) => {
        const percent = (value / record.quotaCap) * 100;
        return (
          <div style={{ width: 150 }}>
            <Progress percent={percent} size="small" />
            <span>{value} {record.unitName}</span>
          </div>
        );
      }
    },
    {
      title: '计费影响',
      dataIndex: 'billingImpact',
      key: 'billingImpact',
      render: (value: number) => `¥${value.toFixed(2)}`
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = {
          active: 'processing',
          frozen: 'warning',
          recovered: 'default'
        };
        return <Tag color={colors[status]}>{status}</Tag>;
      }
    }
  ];

  const auditColumns = [
    {
      title: '操作类型',
      dataIndex: 'actionType',
      key: 'actionType',
      render: (type: string) => <Tag>{type}</Tag>
    },
    {
      title: '批次号',
      dataIndex: 'batchNo',
      key: 'batchNo'
    },
    {
      title: '操作前额度',
      dataIndex: 'beforeQuota',
      key: 'beforeQuota'
    },
    {
      title: '操作后额度',
      dataIndex: 'afterQuota',
      key: 'afterQuota'
    },
    {
      title: '操作人',
      dataIndex: 'operator',
      key: 'operator'
    },
    {
      title: '操作时间',
      dataIndex: 'actionAt',
      key: 'actionAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm:ss')
    }
  ];

  const totalBilling = quotas.reduce((sum, q) => sum + q.billingImpact, 0);

  return (
    <div>
      <Card title="组织基本信息">
        <Descriptions>
          <Descriptions.Item label="组织标识">{org.orgSlug}</Descriptions.Item>
          <Descriptions.Item label="法定名称">{org.legalName}</Descriptions.Item>
          <Descriptions.Item label="试用套餐">{org.trialPlanCode}</Descriptions.Item>
          <Descriptions.Item label="合同潜力">
            <Tag color={getPotentialColor(org.contractPotential)}>
              {org.contractPotential.toUpperCase()}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="客户成功经理">{org.csmName}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag>{org.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="试用开始日期">
            {dayjs(org.trialStartDate).format('YYYY-MM-DD')}
          </Descriptions.Item>
          <Descriptions.Item label="试用结束日期">
            {dayjs(org.trialEndDate).format('YYYY-MM-DD')}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="计费概览" style={{ marginTop: 16 }}>
        <Row gutter={16}>
          <Col span={8}>
            <Statistic title="功能数量" value={quotas.length} />
          </Col>
          <Col span={8}>
            <Statistic title="总计费影响" value={totalBilling} precision={2} prefix="¥" />
          </Col>
          <Col span={8}>
            <Statistic title="暂缓请求" value={holdRequests.length} />
          </Col>
        </Row>
      </Card>

      <Card title="功能额度" style={{ marginTop: 16 }}>
        <Table
          columns={quotaColumns}
          dataSource={quotas}
          rowKey="id"
          loading={isLoading}
          pagination={false}
        />
      </Card>

      {audits.length > 0 && (
        <Card title="审计记录" style={{ marginTop: 16 }}>
          <Table
            columns={auditColumns}
            dataSource={audits}
            rowKey="id"
            loading={isLoading}
            pagination={{ pageSize: 5 }}
          />
        </Card>
      )}
    </div>
  );
};
