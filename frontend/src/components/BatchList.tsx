import React from 'react';
import { Card, Table, Tag, Button, Space, Badge } from 'antd';
import { EyeOutlined, PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { recoveryBatchApi } from '../api';
import { RecoveryBatch } from '../types';
import dayjs from 'dayjs';

export const BatchList: React.FC = () => {
  const navigate = useNavigate();

  const { data: batches, isLoading } = useQuery({
    queryKey: ['batches'],
    queryFn: () => recoveryBatchApi.list()
  });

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

  const getStateText = (state: string) => {
    const texts: Record<string, string> = {
      draft: '草稿',
      pending: '待执行',
      processing: '执行中',
      completed: '已完成',
      cancelled: '已取消'
    };
    return texts[state] || state;
  };

  const columns = [
    {
      title: '批次号',
      dataIndex: 'batchNo',
      key: 'batchNo',
      render: (text: string) => (
        <a onClick={() => navigate(`/batches/${text}`)}>{text}</a>
      )
    },
    {
      title: '计划日期',
      dataIndex: 'plannedDate',
      key: 'plannedDate',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '组织数量',
      key: 'orgCount',
      render: (_: any, record: RecoveryBatch) => {
        const orgs = JSON.parse(record.includedOrgSlugs || '[]');
        return <Badge count={orgs.length} showZero color="blue" />;
      }
    },
    {
      title: '状态',
      dataIndex: 'batchState',
      key: 'batchState',
      render: (state: string) => (
        <Tag color={getStateColor(state)}>{getStateText(state)}</Tag>
      )
    },
    {
      title: '创建人',
      dataIndex: 'createdBy',
      key: 'createdBy'
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: RecoveryBatch) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/batches/${record.batchNo}`)}
          >
            查看
          </Button>
        </Space>
      )
    }
  ];

  return (
    <Card
      title="回收批次列表"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/batches/create')}
        >
          新建批次
        </Button>
      }
    >
      <Table
        columns={columns}
        dataSource={batches}
        rowKey="batchNo"
        loading={isLoading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条记录`
        }}
      />
    </Card>
  );
};
