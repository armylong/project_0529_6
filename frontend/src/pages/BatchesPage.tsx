import React, { useState } from 'react';
import { Button, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { BatchList, CreateBatchModal } from '../components';

export const BatchesPage: React.FC = () => {
  const [createModalVisible, setCreateModalVisible] = useState(false);

  const handleCreateSuccess = () => {
    setCreateModalVisible(false);
  };

  return (
    <div>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <BatchList />
      </Space>

      <CreateBatchModal
        visible={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
};
