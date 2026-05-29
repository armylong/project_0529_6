import React from 'react';
import { Modal, Form, Input, DatePicker, Select, message } from 'antd';
import dayjs from 'dayjs';

interface HoldRequestModalProps {
  visible: boolean;
  orgSlug: string;
  featureKey?: string;
  onCancel: () => void;
  onSuccess: () => void;
}

export const HoldRequestModal: React.FC<HoldRequestModalProps> = ({
  visible,
  orgSlug,
  featureKey,
  onCancel,
  onSuccess
}) => {
  const [form] = Form.useForm();

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const data = {
        orgSlug,
        featureKey: values.featureKey,
        holdUntil: values.holdUntil.format('YYYY-MM-DD'),
        holdReason: values.holdReason,
        requestedBy: '当前用户'
      };
      
      message.success('暂缓请求已提交');
      form.resetFields();
      onSuccess();
    } catch (error) {
      message.error('提交失败');
    }
  };

  return (
    <Modal
      title="申请暂缓"
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      okText="提交"
      cancelText="取消"
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="featureKey"
          label="功能"
          initialValue={featureKey}
          rules={[{ required: true, message: '请选择功能' }]}
        >
          <Select placeholder="请选择功能">
            <Select.Option value="api_calls">API调用</Select.Option>
            <Select.Option value="storage">存储</Select.Option>
            <Select.Option value="users">用户数</Select.Option>
            <Select.Option value="projects">项目数</Select.Option>
            <Select.Option value="reports">报表数</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="holdUntil"
          label="暂缓截止日期"
          rules={[{ required: true, message: '请选择截止日期' }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="holdReason"
          label="暂缓原因"
          rules={[{ required: true, message: '请输入暂缓原因' }]}
        >
          <Input.TextArea rows={4} placeholder="请输入暂缓原因" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
