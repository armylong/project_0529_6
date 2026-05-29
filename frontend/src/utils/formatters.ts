import dayjs from 'dayjs';

export const formatDate = (date: string | Date, format: string = 'YYYY-MM-DD'): string => {
  return dayjs(date).format(format);
};

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('zh-CN').format(num);
};

export const formatPercentage = (value: number, decimals: number = 2): string => {
  return `${(value * 100).toFixed(decimals)}%`;
};

export const getDaysUntil = (dateString: string): number => {
  const date = dayjs(dateString);
  const today = dayjs();
  return date.diff(today, 'day');
};

export const isExpired = (dateString: string): boolean => {
  return dayjs(dateString).isBefore(dayjs());
};

export const getPotentialColor = (potential: string): string => {
  const colors: Record<string, string> = {
    high: 'red',
    medium: 'orange',
    low: 'green'
  };
  return colors[potential] || 'default';
};

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    active: 'processing',
    expired: 'warning',
    recovered: 'default',
    extended: 'success'
  };
  return colors[status] || 'default';
};

export const getBatchStateColor = (state: string): string => {
  const colors: Record<string, string> = {
    draft: 'default',
    pending: 'processing',
    processing: 'warning',
    completed: 'success',
    cancelled: 'error'
  };
  return colors[state] || 'default';
};
