import React from 'react';
import { Modal, Form, Input, DatePicker, Select, message } from 'antd';
import dayjs from 'dayjs';

interface CreateBatchModalProps {
  visible: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

export const CreateBatchModal: React.FC<CreateBatchModalProps> = ({
  visible,
  onCancel,
  onSuccess
}) => {
  const [form] = Form.useForm();

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const data = {
        plannedDate: values.plannedDate.format('YYYY-MM-DD'),
        includedOrgSlugs: [],
        createdBy: '当前用户',
        operatorMemo: values.operatorMemo
      };
      
      message.success('批次创建成功');
      form.resetFields();
      onSuccess();
    } catch (error) {
      message.error('创建失败');
    }
  };

  return (
    <Modal
      title="创建回收批次"
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      okText="创建"
      cancelText="取消"
      width={600}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="plannedDate"
          label="计划执行日期"
          rules={[{ required: true, message: '请选择计划日期' }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="operatorMemo"
          label="备注"
        >
          <Input.TextArea rows={4} placeholder="请输入备注信息" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
