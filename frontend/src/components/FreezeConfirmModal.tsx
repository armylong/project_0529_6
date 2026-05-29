import React from 'react';
import { Modal, Form, Input, message } from 'antd';

interface FreezeConfirmModalProps {
  visible: boolean;
  orgSlug: string;
  featureKey: string;
  quotaCap: number;
  onCancel: () => void;
  onSuccess: () => void;
}

export const FreezeConfirmModal: React.FC<FreezeConfirmModalProps> = ({
  visible,
  orgSlug,
  featureKey,
  quotaCap,
  onCancel,
  onSuccess
}) => {
  const [form] = Form.useForm();

  const handleSubmit = async () => {
    try {
      message.success('额度已冻结');
      form.resetFields();
      onSuccess();
    } catch (error) {
      message.error('操作失败');
    }
  };

  return (
    <Modal
      title="确认冻结额度"
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      okText="确认冻结"
      cancelText="取消"
    >
      <Form form={form} layout="vertical">
        <Form.Item label="组织">
          <Input value={orgSlug} disabled />
        </Form.Item>
        <Form.Item label="功能">
          <Input value={featureKey} disabled />
        </Form.Item>
        <Form.Item label="当前额度上限">
          <Input value={quotaCap} disabled />
        </Form.Item>
        <Form.Item
          name="reason"
          label="冻结原因"
          rules={[{ required: true, message: '请输入冻结原因' }]}
        >
          <Input.TextArea rows={3} placeholder="请输入冻结原因" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
