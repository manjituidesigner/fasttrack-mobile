import React, { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { BarChart3 } from 'lucide-react-native';
import {
  Button,
  Card,
  DataTable,
  DatePicker,
  Dropdown,
  EmptyState,
  ErrorState,
  Loader,
  RadioGroup,
  type DataColumn,
} from '../../../components/ui';
import type { ApiError, SelectOption } from '../../../types/common';
import { SuperAdminShell } from '../components/SuperAdminShell';
import { superAdminService } from '../services/superAdmin.service';
import type { RbsmDashboardSummary } from '../types/superAdmin.types';

const RBMS_TYPE_OPTIONS: Array<SelectOption<number>> = [
  { label: 'All Categories', value: 0 },
  { label: 'Buyers', value: 1 },
  { label: 'Exhibitors', value: 2 },
  { label: 'Awards', value: 3 },
  { label: 'Visitors', value: 4 },
];

const STATUS_FILTER_OPTIONS: Array<SelectOption<string>> = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
];

export function RbsmDashboardScreen() {
  const [selectedType, setSelectedType] = useState<number>(0);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [fromDate, setFromDate] = useState('2024-01-01');
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));

  const [summary, setSummary] = useState<RbsmDashboardSummary>({
    buyers: 0,
    exhibitors: 0,
    awards: 0,
    visitors: 0,
  });
  const [records, setRecords] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRbsm = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await superAdminService.getRbsmDashboard({
        _type: selectedType,
        _fromDate: fromDate || null,
        _toDate: toDate || null,
      });
      if (res.success && res.data) {
        setSummary(res.data.summary);
        setRecords(res.data.records || []);
      }
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Failed to load RBMS Dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRbsm();
  }, []);

  const filteredRecords = useMemo(() => {
    if (statusFilter === 'all') return records;
    return records.filter((item) => {
      const raw = String(item.status || item.application_status || '').toLowerCase();
      return raw.includes(statusFilter);
    });
  }, [records, statusFilter]);

  const columns: Array<DataColumn<Record<string, unknown>>> = useMemo(() => {
    if (!filteredRecords.length) return [];
    return Object.keys(filteredRecords[0])
      .slice(0, 6)
      .map((key) => ({
        key,
        header: key.replace(/_/g, ' ').toUpperCase(),
        flex: 1,
        render: (row) => (
          <Text className="text-xs text-slate-700" numberOfLines={2}>
            {row[key] !== null && row[key] !== undefined ? String(row[key]) : '—'}
          </Text>
        ),
      }));
  }, [filteredRecords]);

  return (
    <SuperAdminShell
      activeKey="rbms"
      title="RBMS Dashboard"
      subtitle="Reverse Buyer Seller Meet — Buyers, Exhibitors, Awards & Visitors"
    >
      <View className="flex-row flex-wrap gap-3 mb-4">
        {[
          { label: 'Buyers', value: summary.buyers },
          { label: 'Exhibitors', value: summary.exhibitors },
          { label: 'Awards', value: summary.awards },
          { label: 'Visitors', value: summary.visitors },
        ].map((item) => (
          <View
            key={item.label}
            className="flex-1 min-w-[140px] rounded-2xl bg-white border border-slate-200 p-4"
          >
            <Text className="text-xs font-medium text-slate-500">{item.label}</Text>
            <Text className="mt-1 text-2xl font-bold text-slate-900">{item.value}</Text>
          </View>
        ))}
      </View>

      <Card title="RBMS Filters" className="mb-4">
        <View className="gap-3">
          <View className="flex-row flex-wrap gap-3">
            <View className="flex-1 min-w-[180px]">
              <Dropdown
                label="Category"
                value={selectedType}
                options={RBMS_TYPE_OPTIONS}
                onChange={setSelectedType}
              />
            </View>
            <View className="flex-1 min-w-[160px]">
              <DatePicker label="From Date" value={fromDate} onChangeText={setFromDate} />
            </View>
            <View className="flex-1 min-w-[160px]">
              <DatePicker label="To Date" value={toDate} onChangeText={setToDate} />
            </View>
          </View>

          <RadioGroup
            label="Status Filter"
            value={statusFilter}
            options={STATUS_FILTER_OPTIONS}
            onChange={setStatusFilter}
            horizontal
          />

          <View className="flex-row justify-end">
            <Button
              title="Refresh RBMS Data"
              onPress={loadRbsm}
              loading={loading}
              leftIcon={<BarChart3 size={16} color="#FFFFFF" />}
            />
          </View>
        </View>
      </Card>

      {loading ? (
        <Loader label="Loading RBMS data..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadRbsm} />
      ) : filteredRecords.length === 0 ? (
        <EmptyState
          title="No RBMS records available"
          description="No records matched the selected category and date range."
        />
      ) : (
        <Card title="RBMS Records" subtitle={`${filteredRecords.length} record(s)`}>
          <DataTable
            columns={columns}
            data={filteredRecords}
            keyExtractor={(_, idx) => String(idx)}
          />
        </Card>
      )}
    </SuperAdminShell>
  );
}
