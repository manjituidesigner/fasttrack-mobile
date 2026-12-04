import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import {
  AppModal,
  Button,
  Card,
  DataTable,
  DatePicker,
  Dropdown,
  ErrorState,
  Input,
  Loader,
  Pagination,
  SearchInput,
  StatusBadge,
  useToast,
  type DataColumn,
} from '../../../components/ui';
import type { ApiError, PaginationMeta, SelectOption } from '../../../types/common';
import { SuperAdminShell } from '../components/SuperAdminShell';
import { superAdminService } from '../services/superAdmin.service';
import type { ExtendedMasterType, MasterType } from '../types/superAdmin.types';

type AnyMasterType = MasterType | ExtendedMasterType;

const MASTER_OPTIONS: Array<SelectOption<AnyMasterType>> = [
  { label: 'Designations', value: 'designations' },
  { label: 'Districts', value: 'districts' },
  { label: 'Sub-Districts', value: 'subdistricts' },
  { label: 'Sub-Tehsils', value: 'subtehsils' },
  { label: 'Application Statuses', value: 'statuses' },
  { label: 'Banks', value: 'banks' },
  { label: 'Sectors', value: 'sectors' },
  { label: 'Holidays', value: 'holidays' },
  { label: 'Boiler Types', value: 'boilertypes' },
  { label: 'Boiler Erectors', value: 'boilererectors' },
];

const CORE_MASTERS: MasterType[] = ['designations', 'districts', 'statuses'];
const CREATABLE_EXTENDED: Array<'banks' | 'sectors' | 'holidays' | 'boilertypes' | 'boilererectors'> = [
  'banks',
  'sectors',
  'holidays',
  'boilertypes',
  'boilererectors',
];

export function MastersScreen() {
  const { showToast } = useToast();
  const [masterType, setMasterType] = useState<AnyMasterType>('designations');
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [itemName, setItemName] = useState('');
  const [desgAbbr, setDesgAbbr] = useState('');
  const [holidayDate, setHolidayDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const loadMasters = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: 10, search: search.trim() || undefined };
      const res = CORE_MASTERS.includes(masterType as MasterType)
        ? await superAdminService.listMasters(masterType as MasterType, params)
        : await superAdminService.listExtendedMaster(masterType as ExtendedMasterType, params);

      setRows(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message || 'Failed to load master records');
    } finally {
      setLoading(false);
    }
  }, [masterType, page, search]);

  useEffect(() => {
    loadMasters();
  }, [loadMasters]);

  const statusBadge = (active: unknown) => (
    <StatusBadge label={active ? 'Active' : 'Inactive'} variant={active ? 'success' : 'neutral'} />
  );

  const getColumns = (): Array<DataColumn<Record<string, unknown>>> => {
    switch (masterType) {
      case 'designations':
        return [
          { key: 'designationname', header: 'Designation', flex: 2 },
          { key: 'abbreviation', header: 'Code', flex: 1 },
          { key: 'isenabled', header: 'Status', flex: 1, render: (r) => statusBadge(r.isenabled) },
        ];
      case 'districts':
        return [
          { key: 'districtname', header: 'District', flex: 2 },
          { key: 'districtcode', header: 'Code', flex: 1 },
          { key: 'enabled', header: 'Status', flex: 1, render: (r) => statusBadge(r.enabled) },
        ];
      case 'subdistricts':
        return [
          { key: 'subdistrictname', header: 'Sub-District', flex: 2 },
          { key: 'subdistrictcode', header: 'Code', flex: 1 },
          { key: 'enabled', header: 'Status', flex: 1, render: (r) => statusBadge(r.enabled) },
        ];
      case 'subtehsils':
        return [
          { key: 'subtehsilname', header: 'Sub-Tehsil', flex: 2 },
          { key: 'subtehsilcode', header: 'Code', flex: 1 },
          { key: 'enabled', header: 'Status', flex: 1, render: (r) => statusBadge(r.enabled) },
        ];
      case 'statuses':
        return [
          { key: 'statusName', header: 'Status Name', flex: 1.5 },
          { key: 'statusDesc', header: 'Description', flex: 2 },
          { key: 'enabledstatus', header: 'Enabled', flex: 0.8, render: (r) => statusBadge(r.enabledstatus) },
        ];
      case 'banks':
        return [
          { key: 'bankname', header: 'Bank Name', flex: 2 },
          { key: 'enabled', header: 'Status', flex: 1, render: (r) => statusBadge(r.enabled) },
        ];
      case 'sectors':
        return [
          { key: 'sectorname', header: 'Sector Name', flex: 2 },
          { key: 'enabled', header: 'Status', flex: 1, render: (r) => statusBadge(r.enabled) },
        ];
      case 'holidays':
        return [
          { key: 'holidaytitle', header: 'Holiday', flex: 2 },
          {
            key: 'holidaydate',
            header: 'Date',
            flex: 1,
            render: (r) => (
              <Text className="text-xs text-slate-700">
                {r.holidaydate ? String(r.holidaydate).slice(0, 10) : '—'}
              </Text>
            ),
          },
          { key: 'enabled', header: 'Status', flex: 0.8, render: (r) => statusBadge(r.enabled) },
        ];
      case 'boilertypes':
        return [
          { key: 'boilertype', header: 'Boiler Type', flex: 2 },
          { key: 'enabled', header: 'Status', flex: 1, render: (r) => statusBadge(r.enabled) },
        ];
      case 'boilererectors':
        return [
          { key: 'erectorname', header: 'Erector Name', flex: 2 },
          { key: 'enabled', header: 'Status', flex: 1, render: (r) => statusBadge(r.enabled) },
        ];
    }
  };

  const canCreate =
    masterType === 'designations' ||
    CREATABLE_EXTENDED.includes(masterType as (typeof CREATABLE_EXTENDED)[number]);

  const activeLabel = MASTER_OPTIONS.find((o) => o.value === masterType)?.label || 'Master';

  const handleSave = async () => {
    if (!itemName.trim()) {
      showToast({ type: 'error', title: 'Name / title is required' });
      return;
    }
    if (masterType === 'designations' && !desgAbbr.trim()) {
      showToast({ type: 'error', title: 'Abbreviation is required' });
      return;
    }

    setSaving(true);
    try {
      if (masterType === 'designations') {
        await superAdminService.createDesignation({
          designationname: itemName.trim(),
          abbreviation: desgAbbr.trim().toUpperCase(),
        });
      } else if (CREATABLE_EXTENDED.includes(masterType as (typeof CREATABLE_EXTENDED)[number])) {
        await superAdminService.createExtendedMaster(
          masterType as (typeof CREATABLE_EXTENDED)[number],
          {
            name: itemName.trim(),
            date: masterType === 'holidays' ? holidayDate : undefined,
          }
        );
      }
      showToast({ type: 'success', title: `${activeLabel} record added` });
      setModalOpen(false);
      setItemName('');
      setDesgAbbr('');
      loadMasters();
    } catch (err) {
      const apiErr = err as ApiError;
      showToast({ type: 'error', title: apiErr?.message || 'Failed to save master record' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <SuperAdminShell
      title="Master Configuration"
      subtitle="Districts, Sub-Districts, Designations, Banks, Sectors, Holidays & Boiler Masters"
      activeKey="masters"
      headerRight={
        canCreate ? (
          <Button
            title={`Add ${activeLabel}`}
            size="sm"
            leftIcon={<Plus size={14} color="#FFFFFF" />}
            onPress={() => setModalOpen(true)}
          />
        ) : undefined
      }
    >
      <Card>
        <View className="gap-3 mb-4">
          <View className="flex-row flex-wrap gap-3">
            <View className="flex-1 min-w-[200px]">
              <Dropdown
                label="Master Category"
                value={masterType}
                options={MASTER_OPTIONS}
                onChange={(val) => {
                  setMasterType(val);
                  setPage(1);
                  setSearch('');
                }}
              />
            </View>
            <View className="flex-1 min-w-[220px] justify-end">
              <SearchInput
                value={search}
                onChangeText={(t) => {
                  setSearch(t);
                  setPage(1);
                }}
                placeholder={`Search ${activeLabel.toLowerCase()}...`}
              />
            </View>
          </View>
        </View>

        {loading ? (
          <Loader label={`Loading ${activeLabel}...`} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadMasters} />
        ) : (
          <>
            <DataTable
              data={rows}
              columns={getColumns()}
              keyExtractor={(r, idx) => String(r.id ?? r.districtcode ?? r.statusId ?? idx)}
            />
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>

      <AppModal
        visible={modalOpen}
        title={`Add ${activeLabel}`}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button title="Cancel" variant="outline" size="sm" onPress={() => setModalOpen(false)} />
            <Button title="Save" size="sm" loading={saving} onPress={handleSave} />
          </>
        }
      >
        <View className="gap-3.5">
          <Input
            label={masterType === 'holidays' ? 'Holiday Title' : `${activeLabel} Name`}
            required
            value={itemName}
            onChangeText={setItemName}
            placeholder={`Enter ${activeLabel.toLowerCase()} name`}
          />
          {masterType === 'designations' && (
            <Input
              label="Abbreviation"
              required
              value={desgAbbr}
              onChangeText={setDesgAbbr}
              placeholder="e.g. DDIR"
              autoCapitalize="characters"
            />
          )}
          {masterType === 'holidays' && (
            <DatePicker label="Holiday Date" value={holidayDate} onChangeText={setHolidayDate} />
          )}
        </View>
      </AppModal>
    </SuperAdminShell>
  );
}
