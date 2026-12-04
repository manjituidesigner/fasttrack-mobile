import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Edit2, Plus } from 'lucide-react-native';
import {
  AppModal,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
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
import { colors } from '../../../theme/tokens';
import type { ApiError, PaginationMeta, SelectOption } from '../../../types/common';
import { SuperAdminShell } from '../components/SuperAdminShell';
import { superAdminService } from '../services/superAdmin.service';
import type { Department } from '../types/superAdmin.types';

const STATUS_FILTER_OPTIONS: Array<SelectOption<string>> = [
  { label: 'All Statuses', value: '' },
  { label: 'Active Only', value: 'true' },
  { label: 'Inactive Only', value: 'false' },
];

export function DepartmentsScreen() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<Department[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [deptName, setDeptName] = useState('');
  const [deptAbbr, setDeptAbbr] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [toggleTarget, setToggleTarget] = useState<Department | null>(null);

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await superAdminService.listDepartments({
        page,
        limit: 10,
        search: search.trim() || undefined,
        isenabled: (statusFilter as 'true' | 'false' | '') || undefined,
      });
      setRows(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  const openCreate = () => {
    setEditing(null);
    setDeptName('');
    setDeptAbbr('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditing(dept);
    setDeptName(dept.departmentname || '');
    setDeptAbbr(dept.abbreviation || '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!deptName.trim() || !deptAbbr.trim()) {
      setFormError('Department name and abbreviation are required.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
        await superAdminService.updateDepartment(editing.id, {
          departmentname: deptName.trim(),
          abbreviation: deptAbbr.trim().toUpperCase(),
        });
        showToast({ type: 'success', title: 'Department updated' });
      } else {
        await superAdminService.createDepartment({
          departmentname: deptName.trim(),
          abbreviation: deptAbbr.trim().toUpperCase(),
        });
        showToast({ type: 'success', title: 'Department created' });
      }
      setModalOpen(false);
      loadDepartments();
    } catch (err) {
      const apiErr = err as ApiError;
      setFormError(apiErr?.message || 'Unable to save department.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    if (!toggleTarget) return;
    setSaving(true);
    try {
      await superAdminService.toggleDepartmentStatus(toggleTarget.id, !toggleTarget.isenabled);
      showToast({
        type: 'success',
        title: `Department ${!toggleTarget.isenabled ? 'activated' : 'deactivated'}`,
      });
      setToggleTarget(null);
      loadDepartments();
    } catch (err) {
      const apiErr = err as ApiError;
      showToast({ type: 'error', title: apiErr?.message || 'Status update failed' });
    } finally {
      setSaving(false);
    }
  };

  const columns: Array<DataColumn<Department>> = [
    { key: 'departmentname', header: 'Department', flex: 2 },
    { key: 'abbreviation', header: 'Code', flex: 0.8 },
    {
      key: 'officer_count',
      header: 'Officers',
      flex: 0.8,
      render: (r) => <Text className="font-medium text-sm text-ink">{r.officer_count ?? 0}</Text>,
    },
    {
      key: 'isenabled',
      header: 'Status',
      flex: 0.9,
      render: (r) => (
        <StatusBadge label={r.isenabled ? 'Active' : 'Inactive'} variant={r.isenabled ? 'success' : 'neutral'} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      flex: 1.3,
      render: (r) => (
        <View className="flex-row gap-2">
          <Button
            title="Edit"
            size="sm"
            variant="outline"
            leftIcon={<Edit2 size={12} color={colors.text} />}
            onPress={() => openEdit(r)}
          />
          <Button
            title={r.isenabled ? 'Disable' : 'Enable'}
            size="sm"
            variant={r.isenabled ? 'danger' : 'secondary'}
            onPress={() => setToggleTarget(r)}
          />
        </View>
      ),
    },
  ];

  return (
    <SuperAdminShell
      title="Department Management"
      subtitle="Manage government departments and officer mappings"
      activeKey="departments"
      headerRight={
        <Button
          title="Add Department"
          size="sm"
          leftIcon={<Plus size={14} color="#FFFFFF" />}
          onPress={openCreate}
        />
      }
    >
      <Card>
        <View className="flex-col md:flex-row gap-3 mb-4">
          <View className="flex-1">
            <SearchInput
              value={search}
              onChangeText={(t) => {
                setSearch(t);
                setPage(1);
              }}
              placeholder="Search department name or code..."
            />
          </View>
          <View className="w-full md:w-56">
            <Dropdown
              value={statusFilter}
              options={STATUS_FILTER_OPTIONS}
              onChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
            />
          </View>
        </View>

        {loading ? (
          <Loader label="Loading departments..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadDepartments} />
        ) : (
          <>
            <DataTable data={rows} columns={columns} keyExtractor={(r) => String(r.id)} />
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>

      <AppModal
        visible={modalOpen}
        title={editing ? 'Edit Department' : 'Create Department'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button title="Cancel" variant="outline" size="sm" onPress={() => setModalOpen(false)} />
            <Button title="Save" size="sm" loading={saving} onPress={handleSave} />
          </>
        }
      >
        <View className="gap-4">
          {formError ? <ErrorState message={formError} /> : null}
          <Input
            label="Department Name"
            required
            value={deptName}
            onChangeText={setDeptName}
            placeholder="e.g. Department of Industries"
          />
          <Input
            label="Abbreviation"
            required
            value={deptAbbr}
            onChangeText={setDeptAbbr}
            placeholder="e.g. IND"
            autoCapitalize="characters"
          />
        </View>
      </AppModal>

      <ConfirmDialog
        visible={Boolean(toggleTarget)}
        title={toggleTarget?.isenabled ? 'Deactivate Department' : 'Activate Department'}
        message={`Are you sure you want to ${toggleTarget?.isenabled ? 'deactivate' : 'activate'} "${toggleTarget?.departmentname}"?`}
        destructive={Boolean(toggleTarget?.isenabled)}
        loading={saving}
        onCancel={() => setToggleTarget(null)}
        onConfirm={handleToggle}
      />
    </SuperAdminShell>
  );
}
