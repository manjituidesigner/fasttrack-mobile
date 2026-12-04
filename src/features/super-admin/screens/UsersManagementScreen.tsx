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
  PasswordInput,
  SearchInput,
  StatusBadge,
  useToast,
  type DataColumn,
} from '../../../components/ui';
import { colors } from '../../../theme/tokens';
import type { ApiError, PaginationMeta, SelectOption } from '../../../types/common';
import { SuperAdminShell } from '../components/SuperAdminShell';
import { superAdminService } from '../services/superAdmin.service';
import type { Department, ManagedUser } from '../types/superAdmin.types';

const ADMIN_ROLE_OPTIONS: Array<SelectOption<string>> = [
  { label: 'Admin (ADMN)', value: 'ADMN' },
  { label: 'CEO Bureau (CEOB)', value: 'CEOB' },
  { label: 'Additional CEO (ACEO)', value: 'ACEO' },
  { label: 'Director (DIRC)', value: 'DIRC' },
];

const OFFICER_ROLE_OPTIONS: Array<SelectOption<string>> = [
  { label: 'GM DIC (GMDC)', value: 'GMDC' },
  { label: 'Department Head (RDHD)', value: 'RDHD' },
  { label: 'Relationship Manager (RMGR)', value: 'RMGR' },
  { label: 'Chief Engineer (CHEN)', value: 'CHEN' },
  { label: 'Nodal Officer (NOFD)', value: 'NOFD' },
];

export interface UsersManagementScreenProps {
  mode: 'admin' | 'officer';
}

export function UsersManagementScreen({ mode }: UsersManagementScreenProps) {
  const { showToast } = useToast();
  const isAdminMode = mode === 'admin';
  const roleOptions = isAdminMode ? ADMIN_ROLE_OPTIONS : OFFICER_ROLE_OPTIONS;

  const [rows, setRows] = useState<ManagedUser[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [username, setUsername] = useState('');
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [mobileno, setMobileno] = useState('');
  const [password, setPassword] = useState('');
  const [roleCode, setRoleCode] = useState(roleOptions[0].value);
  const [departmentId, setDepartmentId] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<ManagedUser | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, deptRes] = await Promise.all([
        superAdminService.listUsers({
          type: mode,
          page,
          limit: 10,
          search: search.trim() || undefined,
        }),
        superAdminService.listDepartments({ page: 1, limit: 100 }),
      ]);
      setRows(usersRes.data || []);
      if (usersRes.meta) setMeta(usersRes.meta);
      setDepartments(deptRes.data || []);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message || `Failed to load ${mode}s`);
    } finally {
      setLoading(false);
    }
  }, [mode, page, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const deptOptions: Array<SelectOption<string>> = [
    { label: 'No Department / State Level', value: '' },
    ...departments.map((d) => ({
      label: `${d.departmentname} (${d.abbreviation})`,
      value: String(d.id),
    })),
  ];

  const openCreate = () => {
    setEditing(null);
    setUsername('');
    setFirstname('');
    setLastname('');
    setEmail('');
    setMobileno('');
    setPassword('');
    setRoleCode(roleOptions[0].value);
    setDepartmentId('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (u: ManagedUser) => {
    setEditing(u);
    setUsername(u.username);
    setFirstname(u.firstname);
    setLastname(u.lastname);
    setEmail(u.email);
    setMobileno(u.mobileno);
    setPassword('');
    setRoleCode(u.roles[0] || roleOptions[0].value);
    setDepartmentId(u.departmentid ? String(u.departmentid) : '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!firstname.trim() || (!editing && (!username.trim() || !email.trim() || password.length < 8))) {
      setFormError(
        editing
          ? 'First name is required.'
          : 'Username, valid email, first name, and password (min 8 chars) are required.'
      );
      return;
    }

    const selectedDept = departments.find((d) => String(d.id) === departmentId);
    setSaving(true);
    setFormError(null);

    try {
      if (editing) {
        await superAdminService.updateUser(editing.id, {
          firstname: firstname.trim(),
          lastname: lastname.trim(),
          mobileno: mobileno.trim(),
          roles: [roleCode],
          departmentid: selectedDept ? selectedDept.id : null,
          departmentname: selectedDept ? selectedDept.departmentname : null,
        });
        showToast({ type: 'success', title: `${isAdminMode ? 'Admin' : 'Officer'} updated` });
      } else {
        await superAdminService.createUser({
          username: username.trim(),
          firstname: firstname.trim(),
          lastname: lastname.trim(),
          email: email.trim(),
          mobileno: mobileno.trim(),
          password,
          roles: [roleCode],
          departmentid: selectedDept ? selectedDept.id : null,
          departmentname: selectedDept ? selectedDept.departmentname : null,
        });
        showToast({ type: 'success', title: `${isAdminMode ? 'Admin' : 'Officer'} created` });
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      const apiErr = err as ApiError;
      setFormError(apiErr?.message || 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    if (!toggleTarget) return;
    setSaving(true);
    try {
      await superAdminService.toggleUserStatus(toggleTarget.id, !toggleTarget.isenabled);
      showToast({
        type: 'success',
        title: `Account ${!toggleTarget.isenabled ? 'activated' : 'deactivated'}`,
      });
      setToggleTarget(null);
      loadData();
    } catch (err) {
      const apiErr = err as ApiError;
      showToast({ type: 'error', title: apiErr?.message || 'Status update failed' });
    } finally {
      setSaving(false);
    }
  };

  const columns: Array<DataColumn<ManagedUser>> = [
    { key: 'username', header: 'Username', flex: 1.2 },
    {
      key: 'name',
      header: 'Name',
      flex: 1.3,
      render: (r) => <Text className="font-sans text-sm text-ink">{`${r.firstname} ${r.lastname}`.trim()}</Text>,
    },
    {
      key: 'roles',
      header: 'Role',
      flex: 0.8,
      render: (r) => <StatusBadge label={r.roles[0] || r.roleCategory} variant="primary" />,
    },
    {
      key: 'departmentname',
      header: 'Department',
      flex: 1.3,
      render: (r) => <Text className="font-sans text-sm text-ink">{r.departmentname || 'State Level'}</Text>,
    },
    {
      key: 'isenabled',
      header: 'Status',
      flex: 0.8,
      render: (r) => (
        <StatusBadge label={r.isenabled ? 'Active' : 'Disabled'} variant={r.isenabled ? 'success' : 'danger'} />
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
      title={isAdminMode ? 'Admin Management' : 'Officer Management'}
      subtitle={
        isAdminMode
          ? 'Manage portal administrators and department assignments'
          : 'Manage departmental officers, heads, and role mappings'
      }
      activeKey={isAdminMode ? 'admins' : 'officers'}
      headerRight={
        <Button
          title={isAdminMode ? 'Add Admin' : 'Add Officer'}
          size="sm"
          leftIcon={<Plus size={14} color="#FFFFFF" />}
          onPress={openCreate}
        />
      }
    >
      <Card>
        <View className="mb-4">
          <SearchInput
            value={search}
            onChangeText={(t) => {
              setSearch(t);
              setPage(1);
            }}
            placeholder={`Search ${mode} by username, name, or email...`}
          />
        </View>

        {loading ? (
          <Loader label={`Loading ${mode}s...`} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <>
            <DataTable data={rows} columns={columns} keyExtractor={(r) => String(r.id)} />
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>

      <AppModal
        visible={modalOpen}
        title={editing ? `Edit ${isAdminMode ? 'Admin' : 'Officer'}` : `Create ${isAdminMode ? 'Admin' : 'Officer'}`}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button title="Cancel" variant="outline" size="sm" onPress={() => setModalOpen(false)} />
            <Button title="Save" size="sm" loading={saving} onPress={handleSave} />
          </>
        }
      >
        <View className="gap-3.5">
          {formError ? <ErrorState message={formError} /> : null}
          {!editing ? (
            <Input
              label="Username"
              required
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              placeholder="e.g. officer.mohali"
            />
          ) : null}
          <Input label="First Name" required value={firstname} onChangeText={setFirstname} />
          <Input label="Last Name" value={lastname} onChangeText={setLastname} />
          {!editing ? (
            <Input
              label="Email"
              required
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          ) : null}
          <Input label="Mobile Number" value={mobileno} onChangeText={setMobileno} keyboardType="phone-pad" />
          {!editing ? (
            <PasswordInput
              label="Password"
              required
              value={password}
              onChangeText={setPassword}
              placeholder="Minimum 8 characters"
            />
          ) : null}
          <Dropdown label="Role" required value={roleCode} options={roleOptions} onChange={setRoleCode} />
          <Dropdown label="Department" value={departmentId} options={deptOptions} onChange={setDepartmentId} />
        </View>
      </AppModal>

      <ConfirmDialog
        visible={Boolean(toggleTarget)}
        title={toggleTarget?.isenabled ? 'Disable Account' : 'Enable Account'}
        message={`Confirm ${toggleTarget?.isenabled ? 'disabling' : 'enabling'} account "${toggleTarget?.username}"?`}
        destructive={Boolean(toggleTarget?.isenabled)}
        loading={saving}
        onCancel={() => setToggleTarget(null)}
        onConfirm={handleToggle}
      />
    </SuperAdminShell>
  );
}
