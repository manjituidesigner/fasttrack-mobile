import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Search, X } from 'lucide-react-native';
import {
  Button,
  Card,
  DataTable,
  Dropdown,
  EmptyState,
  ErrorState,
  Input,
  Loader,
  StatusBadge,
  type DataColumn,
} from '../../../components/ui';
import type { ApiError, SelectOption } from '../../../types/common';
import { SuperAdminShell } from '../components/SuperAdminShell';
import { superAdminService } from '../services/superAdmin.service';
import type { SearchFiltersData } from '../types/superAdmin.types';

const SEARCH_BY_OPTIONS: Array<SelectOption<number>> = [
  { label: 'State (Punjab)', value: 0 },
  { label: 'District Level', value: 1 },
  { label: 'Invest Punjab (State) Level', value: 2 },
];

const PROJECT_TYPE_OPTIONS: Array<SelectOption<number>> = [
  { label: 'All', value: 0 },
  { label: 'CAF', value: 1 },
  { label: 'S-CAF', value: 2 },
];

export function SearchProjectsScreen() {
  const [filters, setFilters] = useState<SearchFiltersData>({
    sectors: [],
    districts: [],
    departments: [],
  });
  const [distStateIp, setDistStateIp] = useState<number>(0);
  const [sectorId, setSectorId] = useState<number>(0);
  const [projectType, setProjectType] = useState<number>(0);
  const [projectDist, setProjectDist] = useState<number>(0);
  const [searchText, setSearchText] = useState('');

  const [projects, setProjects] = useState<Array<Record<string, unknown>>>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    superAdminService
      .getSearchFilters()
      .then((res) => {
        if (res.success && res.data) setFilters(res.data);
      })
      .catch(() => {});
  }, []);

  const sectorOptions: Array<SelectOption<number>> = [
    { label: 'All', value: 0 },
    ...filters.sectors.map((s) => ({ label: s.sectorname, value: s.id })),
  ];

  const districtOptions: Array<SelectOption<number>> = [
    { label: 'All', value: 0 },
    ...filters.districts.map((d) => ({ label: d.districtname, value: d.districtcode })),
  ];

  const handleSearch = useCallback(async () => {
    if (!searchText.trim()) {
      setError('Please enter a Project Name, PIN, Mobile No., or Company PAN.');
      return;
    }
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const res = await superAdminService.searchProjects({
        search: searchText.trim(),
        disStateAll: distStateIp,
        sectorId,
        project_type: projectType,
        project_dist: projectDist,
        currentPage: 0,
        limit: 25,
      });
      setProjects(res.data?.projects || []);
      setTotalCount(res.data?.totalCount || 0);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr?.message || 'Failed to search projects.');
    } finally {
      setLoading(false);
    }
  }, [searchText, distStateIp, sectorId, projectType, projectDist]);

  const handleReset = () => {
    setDistStateIp(0);
    setSectorId(0);
    setProjectType(0);
    setProjectDist(0);
    setSearchText('');
    setProjects([]);
    setTotalCount(0);
    setHasSearched(false);
    setError(null);
  };

  const columns: Array<DataColumn<Record<string, unknown>>> = [
    {
      key: 'ipin',
      header: 'PIN',
      flex: 1,
      render: (r) => <StatusBadge label={String(r.ipin ?? r.pin ?? '—')} variant="primary" />,
    },
    { key: 'projectname', header: 'Project Name', flex: 2 },
    { key: 'companyname', header: 'Company / Entity', flex: 1.5 },
    { key: 'districtname', header: 'District', flex: 1 },
  ];

  return (
    <SuperAdminShell
      title="Search Projects"
      subtitle="Search by Project Name, PIN, Mobile No., or Company PAN"
      activeKey="search"
    >
      <Card>
        <View className="gap-4">
          <View className="flex-col md:flex-row gap-3">
            <View className="flex-1">
              <Dropdown
                label="Search By"
                value={distStateIp}
                options={SEARCH_BY_OPTIONS}
                onChange={setDistStateIp}
              />
            </View>
            <View className="flex-1">
              <Dropdown
                label="Sector"
                value={sectorId}
                options={sectorOptions}
                onChange={setSectorId}
              />
            </View>
          </View>

          <View className="flex-col md:flex-row gap-3">
            <View className="flex-1">
              <Dropdown
                label="Project Type"
                value={projectType}
                options={PROJECT_TYPE_OPTIONS}
                onChange={setProjectType}
              />
            </View>
            <View className="flex-1">
              <Dropdown
                label="District *"
                value={projectDist}
                options={districtOptions}
                onChange={setProjectDist}
              />
            </View>
          </View>

          <Input
            label="Search by Project Name / PIN / Mobile No. / Company PAN"
            required
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Enter Project Name, PIN, Mobile, or Company PAN"
            onSubmitEditing={handleSearch}
          />

          {error ? <ErrorState message={error} /> : null}

          <View className="flex-row gap-3">
            <Button
              title="Search"
              variant="primary"
              loading={loading}
              leftIcon={<Search size={15} color="#FFFFFF" />}
              onPress={handleSearch}
            />
            <Button
              title="Reset"
              variant="outline"
              leftIcon={<X size={15} color="#0F172A" />}
              onPress={handleReset}
            />
          </View>
        </View>
      </Card>

      {loading ? (
        <Loader label="Searching projects..." />
      ) : hasSearched ? (
        <Card
          title="Search Results"
          subtitle={`${totalCount} matching project(s)`}
        >
          {projects.length === 0 ? (
            <EmptyState
              title="No matching projects"
              description="No project matches the selected combination. Please try different criteria."
            />
          ) : (
            <DataTable
              data={projects}
              columns={columns}
              keyExtractor={(r, idx) => String(r.ipin ?? r.id ?? idx)}
            />
          )}
        </Card>
      ) : null}
    </SuperAdminShell>
  );
}
