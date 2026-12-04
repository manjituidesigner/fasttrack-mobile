import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import {
  AppModal,
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  Loader,
  Pagination,
  RadioGroup,
  useToast,
  type DataColumn,
} from '../../../components/ui';
import type { ApiError, PaginationMeta, SelectOption } from '../../../types/common';
import { SuperAdminShell } from '../components/SuperAdminShell';
import { superAdminService } from '../services/superAdmin.service';
import type { PortalContentType } from '../types/superAdmin.types';

const CONTENT_TABS: Array<SelectOption<PortalContentType>> = [
  { label: 'News', value: 'news' },
  { label: 'Notifications', value: 'notifications' },
];

export function TimelinesScreen() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await superAdminService.listTimelines({ page, limit: 15 });
      setRows(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message || 'Failed to load timelines');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const columns: Array<DataColumn<Record<string, unknown>>> = useMemo(() => {
    if (!rows.length) return [];
    return Object.keys(rows[0])
      .slice(0, 5)
      .map((key) => ({
        key,
        header: key.replace(/_/g, ' ').toUpperCase(),
        flex: 1,
        render: (r) => (
          <Text className="text-xs text-slate-700" numberOfLines={2}>
            {r[key] !== null && r[key] !== undefined ? String(r[key]) : '—'}
          </Text>
        ),
      }));
  }, [rows]);

  return (
    <SuperAdminShell
      activeKey="timelines"
      title="Timelines & Workflow"
      subtitle="Service stage timelines and SLA configuration"
    >
      <Card>
        {loading ? (
          <Loader label="Loading timelines..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No timeline records found"
            description="No service stage timelines are configured yet."
          />
        ) : (
          <>
            <DataTable
              data={rows}
              columns={columns}
              keyExtractor={(r, idx) => String(r.id ?? idx)}
            />
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>
    </SuperAdminShell>
  );
}

export function MeetingsScreen() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await superAdminService.listMeetings({ page, limit: 15 });
      setRows(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message || 'Failed to load meeting schedules');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const columns: Array<DataColumn<Record<string, unknown>>> = useMemo(() => {
    if (!rows.length) return [];
    return Object.keys(rows[0])
      .slice(0, 5)
      .map((key) => ({
        key,
        header: key.replace(/_/g, ' ').toUpperCase(),
        flex: 1,
        render: (r) => (
          <Text className="text-xs text-slate-700" numberOfLines={2}>
            {r[key] !== null && r[key] !== undefined ? String(r[key]) : '—'}
          </Text>
        ),
      }));
  }, [rows]);

  return (
    <SuperAdminShell
      activeKey="meetings"
      title="Meeting Schedule"
      subtitle="Scheduled department and committee review meetings"
    >
      <Card>
        {loading ? (
          <Loader label="Loading meeting schedules..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No meetings scheduled"
            description="No meeting schedule records were returned."
          />
        ) : (
          <>
            <DataTable
              data={rows}
              columns={columns}
              keyExtractor={(r, idx) => String(r.id ?? idx)}
            />
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>
    </SuperAdminShell>
  );
}

export function WebsiteContentScreen() {
  const { showToast } = useToast();
  const [contentType, setContentType] = useState<PortalContentType>('news');
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await superAdminService.listPortalContent(contentType, { page, limit: 15 });
      setRows(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message || 'Failed to load portal content');
    } finally {
      setLoading(false);
    }
  }, [contentType, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    if (!title.trim()) {
      showToast({ type: 'error', title: 'Title is required' });
      return;
    }
    setSaving(true);
    try {
      await superAdminService.createPortalContent(contentType, {
        title: title.trim(),
        description: description.trim(),
      });
      showToast({
        type: 'success',
        title: contentType === 'news' ? 'News published' : 'Notification published',
      });
      setModalOpen(false);
      setTitle('');
      setDescription('');
      load();
    } catch (err) {
      const apiErr = err as ApiError;
      showToast({ type: 'error', title: apiErr?.message || 'Failed to publish content' });
    } finally {
      setSaving(false);
    }
  };

  const columns: Array<DataColumn<Record<string, unknown>>> = [
    { key: 'title', header: 'Title', flex: 1.5 },
    { key: 'description', header: 'Description', flex: 2 },
    {
      key: 'date',
      header: 'Date',
      flex: 1,
      render: (r) => {
        const raw = r.newsdate || r.notificationdate;
        return (
          <Text className="text-xs text-slate-700">
            {raw ? String(raw).slice(0, 10) : '—'}
          </Text>
        );
      },
    },
  ];

  return (
    <SuperAdminShell
      activeKey="website-content"
      title="WebSite Content"
      subtitle="Manage Portal News & Official Notifications"
      headerRight={
        <Button
          title={contentType === 'news' ? 'Add News' : 'Add Notification'}
          size="sm"
          leftIcon={<Plus size={14} color="#FFFFFF" />}
          onPress={() => setModalOpen(true)}
        />
      }
    >
      <Card>
        <View className="mb-4">
          <RadioGroup
            horizontal
            value={contentType}
            options={CONTENT_TABS}
            onChange={(val) => {
              setContentType(val);
              setPage(1);
            }}
          />
        </View>

        {loading ? (
          <Loader label={`Loading ${contentType}...`} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : rows.length === 0 ? (
          <EmptyState
            title={`No ${contentType} found`}
            description="Create a new entry using the button above."
          />
        ) : (
          <>
            <DataTable
              data={rows}
              columns={columns}
              keyExtractor={(r, idx) => String(r.id ?? r.newsid ?? r.notificationid ?? idx)}
            />
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>

      <AppModal
        visible={modalOpen}
        title={contentType === 'news' ? 'Publish News' : 'Publish Notification'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button title="Cancel" variant="outline" size="sm" onPress={() => setModalOpen(false)} />
            <Button title="Publish" size="sm" loading={saving} onPress={handleCreate} />
          </>
        }
      >
        <View className="gap-3.5">
          <Input
            label="Title"
            required
            value={title}
            onChangeText={setTitle}
            placeholder="Enter headline"
          />
          <Input
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Enter details"
            multiline
            numberOfLines={3}
          />
        </View>
      </AppModal>
    </SuperAdminShell>
  );
}
