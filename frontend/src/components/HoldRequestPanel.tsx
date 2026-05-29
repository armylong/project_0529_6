import React from 'react';
import { Card, Table, Tag, Button, Space, Modal, message } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { holdRequestApi } from '../api';
import { HoldRequest } from '../types';
import dayjs from 'dayjs';

export const HoldRequestPanel: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useQuery({
    queryKey: ['hold-requests', 'pending'],
    queryFn: () => holdRequestApi.list({ status: 'pending' })
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => holdRequestApi.approve(id, '当前用户'),
    onSuccess: () => {
      message.success('已批准');
      queryClient.invalidateQueries({ queryKey: ['hold-requests'] });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) => holdRequestApi.reject(id, '当前用户'),
    onSuccess: () => {
      message.success('已拒绝');
      queryClient.invalidateQueries({ queryKey: ['hold-requests'] });
    }
  });

  const handleApprove = (id: number) => {
    Modal.confirm({
      title: '确认批准',
      content: '确定要批准此暂缓请求吗？',
      onOk: () => approveMutation.mutate(id)
    });
  };

  const handleReject = (id: number) => {
    Modal.confirm({
      title: '确认拒绝',
      content: '确定要拒绝此暂缓请求吗？',
      onOk: () => rejectMutation.mutate(id)
    });
  };

  const columns = [
    {
      title: '组织',
      dataIndex: 'orgSlug',
      key: 'orgSlug'
    },
    {
      title: '功能',
      dataIndex: 'featureKey',
      key: 'featureKey'
    },
    {
      title: '暂缓截止',
      dataIndex: 'holdUntil',
      key: 'holdUntil',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '原因',
      dataIndex: 'holdReason',
      key: 'holdReason',
      ellipsis: true
    },
    {
      title: '申请人',
      dataIndex: 'requestedBy',
      key: 'requestedBy'
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: HoldRequest) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<CheckOutlined />}
            onClick={() => handleApprove(record.id)}
            loading={approveMutation.isPending}
          >
            批准
          </Button>
          <Button
            danger
            size="small"
            icon={<CloseOutlined />}
            onClick={() => handleReject(record.id)}
            loading={rejectMutation.isPending}
          >
            拒绝
          </Button>
        </Space>
      )
    }
  ];

  return (
    <Card title="暂缓请求审批">
      <Table
        columns={columns}
        dataSource={requests}
        rowKey="id"
        loading={isLoading}
        pagination={{
          pageSize: 10,
          showTotal: (total) => `共 ${total} 条待审批`
        }}
      />
    </Card>
  );
};
