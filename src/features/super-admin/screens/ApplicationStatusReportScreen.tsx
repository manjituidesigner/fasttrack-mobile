import React, { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { Download, Eye } from 'lucide-react-native';
import {
  AppModal,
  Button,
  Card,
  DataTable,
  DatePicker,
  Dropdown,
  EmptyState,
  ErrorState,
  Loader,
  RadioGroup,
  useToast,
  type DataColumn,
} from '../../../components/ui';
import { colors } from '../../../theme/tokens';
import type { ApiError, SelectOption } from '../../../types/common';
import { SuperAdminShell } from '../components/SuperAdminShell';
import { superAdminService } from '../services/superAdmin.service';
import type { SearchFiltersData } from '../types/superAdmin.types';

const CLEARANCE_TYPES: Array<SelectOption<string>> = [
  { label: 'Regulatory Clearance', value: 'RC' },
  { label: 'Fiscal Incentive', value: 'FI' },
  { label: 'Services', value: 'SR' },
  { label: 'Migration', value: 'MG' },
  { label: 'StartUp', value: 'STU' },
];

const CLEARANCE_STATUSES: Array<SelectOption<number>> = [
  { label: 'List of Clearance Beyond Time', value: 1 },
  { label: 'List of Approved Clearance', value: 2 },
  { label: 'List of InProcess Clearance', value: 3 },
  { label: 'List of Rejected Clearance', value: 4 },
  { label: 'Beyond 50% Processing Time', value: 6 },
  { label: 'Beyond 65% Processing Time', value: 7 },
  { label: 'Beyond 70% Processing Time', value: 5 },
  { label: 'Beyond 80% Processing Time', value: 8 },
  { label: 'List of Deemed Approvals', value: 9 },
  { label: 'List of All Pre-Scrutiny Applications', value: 11 },
];

const STATE_DISTRICT_OPTIONS: Array<SelectOption<number>> = [
  { label: 'All', value: 3 },
  { label: 'District Application', value: 1 },
  { label: 'State Application', value: 2 },
];

const PENDING_AT_OPTIONS: Array<SelectOption<number>> = [
  { label: 'All', value: 3 },
  { label: 'Pending At Investor Side', value: 1 },
  { label: 'Pending At Department Side', value: 2 },
];

const REPORT_TYPE_OPTIONS: Array<SelectOption<number>> = [
  { label: 'Financial Year', value: 1 },
  { label: 'Date Wise', value: 2 },
];

const FIN_YEAR_OPTIONS: Array<SelectOption<string>> = [
  { label: 'All', value: 'All' },
  { label: '2026-2027', value: '2026-2027' },
  { label: '2025-2026', value: '2025-2026' },
  { label: '2024-2025', value: '2024-2025' },
  { label: '2023-2024', value: '2023-2024' },
  { label: '2022-2023', value: '2022-2023' },
  { label: '2021-2022', value: '2021-2022' },
  { label: '2020-2021', value: '2020-2021' },
  { label: '2019-2020', value: '2019-2020' },
  { label: '2018-2019', value: '2018-2019' },
];

export function ApplicationStatusReportScreen() {
  const { showToast } = useToast();
  const [filters, setFilters] = useState<SearchFiltersData>({
    sectors: [],
    districts: [],
    departments: [],
  });

  const [formType, setFormType] = useState('RC');
  const [status, setStatus] = useState<number>(1);
  const [stateDistrict, setStateDistrict] = useState<number>(3);
  const [invtDeptPending, setInvtDeptPending] = useState<number>(3);
  const [districtId, setDistrictId] = useState<number>(0);
  const [departmentId, setDepartmentId] = useState<number>(0);
  const [reportType, setReportType] = useState<number>(1);
  const [fYear, setFYear] = useState<string>('2026-2027');
  const [fromDate, setFromDate] = useState('2025-04-01');
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));

  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<Record<string, unknown> | null>(null);

  // Matches applicationstatusreport.component.ts ChangeClearanceType
  const isPending = [1, 3, 5, 6, 7].includes(status);

  useEffect(() => {
    superAdminService
      .getSearchFilters()
      .then((res) => {
        if (res.success && res.data) setFilters(res.data);
      })
      .catch(() => {});
  }, []);

  const districtOptions: Array<SelectOption<number>> = [
    { label: 'All', value: 0 },
    ...filters.districts.map((d) => ({ label: d.districtname, value: d.districtcode })),
  ];

  const departmentOptions: Array<SelectOption<number>> = [
    { label: 'All', value: 0 },
    ...filters.departments.map((d) => ({ label: d.departmentname, value: d.id })),
  ];

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setHasSubmitted(true);
    try {
      const res = await superAdminService.getApplicationStatusReport({
        formType,
        status,
        stateDistrict,
        invtDeptPending,
        fyear: reportType === 1 ? fYear : 'All',
        district: [districtId],
        department: [departmentId],
        from_date: fromDate,
        to_date: toDate,
        report_type: reportType,
      });
      setRows(res.data || []);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message || 'Failed to generate application status report');
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    if (!rows.length) {
      showToast({ type: 'info', title: 'No records to export', description: 'Click Show first to load report data.' });
      return;
    }
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const headers = Object.keys(rows[0]);
      const csvLines = [
        headers.join(','),
        ...rows.map((r) =>
          headers
            .map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`)
            .join(',')
        ),
      ];
      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Application_Status_Report_${formType}_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast({ type: 'success', title: 'Report exported to CSV/Excel' });
      return;
    }
    showToast({ type: 'info', title: `${rows.length} rows ready for export` });
  };

  const columns: Array<DataColumn<Record<string, unknown>>> = [
    {
      key: 'sno',
      header: 'S.No.',
      flex: 0.4,
      render: (r) => <Text className="text-xs text-slate-700">{String(r._sno ?? '')}.</Text>,
    },
    {
      key: 'pin',
      header: 'PIN / Application Date',
      flex: 1.2,
      render: (r) => (
        <View>
          <Text className="text-xs font-bold text-slate-900">
            {String(r.iPin || r.ipin || '—')}
          </Text>
          <Text className="text-[11px] text-slate-500">
            {r.ApplicationDate ? String(r.ApplicationDate).slice(0, 10) : '—'}
          </Text>
        </View>
      ),
    },
    {
      key: 'project',
      header: 'Project Name / District',
      flex: 1.5,
      render: (r) => (
        <View>
          <Text className="text-xs font-medium text-slate-900" numberOfLines={2}>
            {String(r.ProjectName || r.projectname || '—')}
          </Text>
          <Text className="text-[11px] text-slate-500">
            {String(r.DistrictName || r.districtname || '—')}
          </Text>
        </View>
      ),
    },
    {
      key: 'service',
      header: 'Service Id / Application Name (Submit Date)',
      flex: 1.5,
      render: (r) => (
        <View>
          <Text className="text-xs font-semibold text-slate-900">
            {String(r.ServiceId || r.serviceid || '—')}
          </Text>
          <Text className="text-[11px] text-slate-500" numberOfLines={2}>
            {String(r.ApplicationName || r.formname || '—')}
          </Text>
        </View>
      ),
    },
    {
      key: 'status',
      header: [2, 9].includes(status)
        ? 'Current Status'
        : 'Current Status / Pending At Official (At Department)',
      flex: 1.4,
      render: (r) => (
        <View>
          <Text className="text-xs font-medium text-slate-900">
            {String(r.CurrentStatus || r.status || '—')}
          </Text>
          <Text className="text-[11px] text-slate-500" numberOfLines={2}>
            {String(r.PendingAtOfficial || r.departmentname || '')}
          </Text>
        </View>
      ),
    },
    {
      key: 'log',
      header: 'Application Log',
      flex: 0.7,
      render: (r) => (
        <Button
          title="View"
          size="sm"
          variant="outline"
          onPress={() => setSelectedLog(r)}
        />
      ),
    },
  ];

  return (
    <SuperAdminShell
      title="Application Status Report"
      subtitle="Clearances, pendency & timeline status report"
      activeKey="status-report"
    >
      <Card>
        <View className="gap-4">
          <View className="flex-col md:flex-row gap-3">
            <View className="flex-1">
              <Dropdown
                label="Select Clearance Type"
                value={formType}
                options={CLEARANCE_TYPES}
                onChange={setFormType}
              />
            </View>
            <View className="flex-1">
              <Dropdown
                label="Select Clearance Status"
                value={status}
                options={CLEARANCE_STATUSES}
                onChange={(val) => {
                  setStatus(val);
                  setRows([]);
                  setHasSubmitted(false);
                }}
              />
            </View>
          </View>

          <RadioGroup
            label="Select State / District"
            horizontal
            value={stateDistrict}
            options={STATE_DISTRICT_OPTIONS}
            onChange={setStateDistrict}
          />

          {isPending ? (
            <RadioGroup
              label="Select Pending At"
              horizontal
              value={invtDeptPending}
              options={PENDING_AT_OPTIONS}
              onChange={setInvtDeptPending}
            />
          ) : null}

          <View className="flex-col md:flex-row gap-3">
            <View className="flex-1">
              <Dropdown
                label="District"
                value={districtId}
                options={districtOptions}
                onChange={setDistrictId}
              />
            </View>
            <View className="flex-1">
              <Dropdown
                label="Department"
                value={departmentId}
                options={departmentOptions}
                onChange={setDepartmentId}
              />
            </View>
          </View>

          <RadioGroup
            label="Select Application Report Type"
            horizontal
            value={reportType}
            options={REPORT_TYPE_OPTIONS}
            onChange={setReportType}
          />

          {reportType === 1 ? (
            <View className="flex-col md:flex-row md:items-end gap-3">
              <View className="flex-1 max-w-[260px]">
                <Dropdown
                  label="Select Financial Year"
                  value={fYear}
                  options={FIN_YEAR_OPTIONS}
                  onChange={setFYear}
                />
              </View>
              <View className="flex-row flex-wrap gap-2.5">
                <Button
                  title="Show"
                  variant="primary"
                  loading={loading}
                  leftIcon={<Eye size={15} color="#FFFFFF" />}
                  onPress={handleSubmit}
                />
                <Button
                  title="Export to Excel"
                  variant="outline"
                  leftIcon={<Download size={15} color={colors.success.DEFAULT} />}
                  onPress={handleExportExcel}
                />
              </View>
            </View>
          ) : (
            <View className="gap-3">
              <View className="flex-col md:flex-row gap-3">
                <View className="flex-1">
                  <DatePicker label="From Date" value={fromDate} onChangeText={setFromDate} />
                </View>
                <View className="flex-1">
                  <DatePicker label="To Date" value={toDate} onChangeText={setToDate} />
                </View>
              </View>
              <View className="flex-row flex-wrap gap-2.5">
                <Button
                  title="Show"
                  variant="primary"
                  loading={loading}
                  leftIcon={<Eye size={15} color="#FFFFFF" />}
                  onPress={handleSubmit}
                />
                <Button
                  title="Export to Excel"
                  variant="outline"
                  leftIcon={<Download size={15} color={colors.success.DEFAULT} />}
                  onPress={handleExportExcel}
                />
              </View>
            </View>
          )}

          {error ? <ErrorState message={error} /> : null}
        </View>
      </Card>

      {loading ? (
        <Loader label="Generating application status report..." />
      ) : hasSubmitted ? (
        rows.length === 0 ? (
          <EmptyState
            title="No Record Found"
            description="No applications matched the selected clearance report criteria."
          />
        ) : (
          <Card title="Report Results" subtitle={`${rows.length} application(s)`}>
            <DataTable
              data={rows.map((r, idx): Record<string, unknown> => ({ ...r, _sno: idx + 1 }))}
              columns={columns}
              keyExtractor={(r, idx) => String(r.iPin || r.ServiceId || idx)}
            />
          </Card>
        )
      ) : null}

      <AppModal
        visible={Boolean(selectedLog)}
        title="Application Log Details"
        onClose={() => setSelectedLog(null)}
        footer={
          <Button title="Close" variant="outline" size="sm" onPress={() => setSelectedLog(null)} />
        }
      >
        {selectedLog ? (
          <View className="gap-2">
            {Object.entries(selectedLog).map(([k, v]) => (
              <View key={k} className="flex-row justify-between gap-2 border-b border-slate-100 pb-1.5">
                <Text className="text-xs font-semibold text-slate-600">{k}</Text>
                <Text className="text-xs text-slate-900 flex-1 text-right" numberOfLines={2}>
                  {v !== null && v !== undefined ? String(v) : '—'}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </AppModal>
    </SuperAdminShell>
  );
}
