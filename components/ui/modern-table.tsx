'use client';

import { Table, ConfigProvider, theme } from 'antd';
import type { TableProps } from 'antd';
import { motion } from 'framer-motion';

export function ModernTable<T extends object>(props: TableProps<T>) {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorBgContainer: 'transparent',
          colorBorderSecondary: 'rgba(255, 255, 255, 0.05)',
        },
        components: {
          Table: {
            headerBg: 'rgba(255, 255, 255, 0.03)',
            headerColor: '#94a3b8',
            rowHoverBg: 'rgba(99, 102, 241, 0.08)',
          },
        },
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass-card !p-0 overflow-hidden"
      >
        <Table<T>
          {...props}
          className={`modern-antd-table ${props.className || ''}`}
          pagination={props.pagination !== false ? {
            ...props.pagination,
            className: 'px-6 py-4 !mb-0',
          } : false}
        />
      </motion.div>
      <style jsx global>{`
        .modern-antd-table .ant-table {
          background: transparent !important;
        }
        .modern-antd-table .ant-table-thead > tr > th {
          border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
          font-weight: 600;
          text-transform: uppercase;
          font-size: 11px;
          letter-spacing: 0.05em;
        }
        .modern-antd-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
          color: #e2e8f0;
          transition: all 0.3s ease;
        }
        .modern-antd-table .ant-table-row:hover td {
          color: #fff !important;
        }
        .modern-antd-table .ant-pagination-item-active {
          background: rgba(99, 102, 241, 0.2) !important;
          border-color: #6366f1 !important;
        }
        .modern-antd-table .ant-table-container {
          border-radius: 16px !important;
        }
      `}</style>
    </ConfigProvider>
  );
}
