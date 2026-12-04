import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  AlertTriangle,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  FileText,
  IndianRupee,
  ListChecks,
  Star,
  Users,
} from 'lucide-react-native';
import {
  AppModal,
  Button,
  Card,
  ChartOrTableCard,
  DataTable,
  DatePicker,
  Dropdown,
  EmptyState,
  ErrorState,
  Loader,
  Pagination,
  RadioGroup,
  SearchInput,
  StatusBadge,
  type DataColumn,
} from '../../../components/ui';
import { colors } from '../../../theme/tokens';
import type { ApiError, SelectOption } from '../../../types/common';
import { SuperAdminShell } from '../components/SuperAdminShell';
import { superAdminService } from '../services/superAdmin.service';
import type { SearchFiltersData } from '../types/superAdmin.types';

interface StepDef {
  id: number;
  label: string;
  shortCode?: string;
}

const MIS_STEPS: StepDef[] = [
  { id: 13, label: 'Quick View (Deemed)', shortCode: 'Q >>' },
  { id: 1, label: 'Proposed Investment (Project)' },
  { id: 2, label: 'Proposed Investment (Amount)' },
  { id: 3, label: 'Right to Business Act' },
  { id: 4, label: 'Regulatory (Overview)', shortCode: 'RCs' },
  { id: 5, label: 'Regulatory (Detailed)' },
  { id: 14, label: 'Services (Overview)', shortCode: 'SRs' },
  { id: 15, label: 'Services (Detailed)' },
  { id: 16, label: 'Proposed Employment' },
  { id: 18, label: 'Incentive' },
  { id: 19, label: 'Ratings & Feedback' },
];

const QUICK_DATE_PRESETS: Array<SelectOption<string>> = [
  { label: 'Today', value: '1' },
  { label: 'Week', value: '2' },
  { label: 'Month', value: '3' },
  { label: 'Custom', value: '4' },
  { label: 'Financial Year', value: '5' },
];

const FIN_YEAR_OPTIONS: Array<SelectOption<string>> = [
  { label: 'All', value: 'All' },
  { label: '2026-27', value: '2026-27' },
  { label: '2025-26', value: '2025-26' },
  { label: '2024-25', value: '2024-25' },
  { label: '2023-24', value: '2023-24' },
  { label: '2022-23', value: '2022-23' },
];

const SEARCH_BY_OPTIONS: Array<SelectOption<number>> = [
  { label: 'State (Punjab)', value: 0 },
  { label: 'District Level', value: 1 },
  { label: 'Invest Punjab (State) Level', value: 2 },
];

const SECTION_LABELS: Record<string, string> = {
  incentiveoverview: 'Application Status Overview',
  incentivesectorwise: 'Sector-wise Distribution',
  incentivedistrictwise: 'District-wise Distribution',
  fidistrictwisebreakdown: 'District-wise Breakdown',
  fisectorwisebreakdown: 'Sector-wise Breakdown',
  fitypewisestatusbreakdown: 'Incentive Type-wise Status',
  fistatevsdistrict: 'State vs District Breakdown',
  proposedInvestmentProject: 'Proposed Investments',
  sectoralBreakdown: 'Sectoral Breakdown',
  districts: 'District-wise Breakdown',
  projectShares: 'Project Share Breakdown',
  proposedInvestmentProjectAppWise: 'Application-wise Proposed Investment',
  overallRTBAFormData: 'RTBA Overview',
  applicationInProcessStatus: 'In-Process Status',
  distWiseAppRejectedStatus: 'District-wise Rejected Status',
  districtWiseApprInProcRtba: 'District-wise RTBA Investment',
  formWiseApprInProcRtba: 'Form-wise RTBA Status',
  applicationApprovedStatus: 'Approved Status',
  overallStateData: 'Overall State Data',
  stateWiseStatus: 'State-wise Status',
  departmentWiseStatus: 'Department-wise Status',
  districtWiseStatus: 'District-wise Status',
  byRCTimelines: 'Timelines Breakdown',
  empoverview: 'Employment Overview',
  directindirectgenderpropemp: 'Direct / Indirect & Gender Breakdown',
  sectorwisepropemp: 'Sector-wise Proposed Employment',
  districtwisepropemp: 'District-wise Proposed Employment',
};

function computePresetDates(preset: string, finYear: string): { fDate: string; tDate: string } {
  const today = new Date();
  const isoToday = today.toISOString().slice(0, 10);

  if (preset === '1') {
    return { fDate: isoToday, tDate: isoToday };
  }
  if (preset === '2') {
    const d = new Date(today);
    d.setDate(d.getDate() - 7);
    return { fDate: d.toISOString().slice(0, 10), tDate: isoToday };
  }
  if (preset === '3') {
    const d = new Date(today);
    d.setMonth(d.getMonth() - 1);
    return { fDate: d.toISOString().slice(0, 10), tDate: isoToday };
  }
  if (preset === '5') {
    if (finYear === 'All' || !finYear.includes('-')) {
      return { fDate: '2018-04-01', tDate: isoToday };
    }
    const startYear = Number(finYear.split('-')[0]);
    return { fDate: `${startYear}-04-01`, tDate: `${startYear + 1}-03-31` };
  }
  return { fDate: '2025-04-01', tDate: isoToday };
}

function renderStepIcon(id: number, active: boolean) {
  const color = active ? '#FFFFFF' : colors.primary.DEFAULT;
  switch (id) {
    case 1:
      return <ListChecks size={16} color={color} />;
    case 2:
      return <IndianRupee size={16} color={color} />;
    case 3:
      return <Briefcase size={16} color={color} />;
    case 5:
    case 15:
      return <BarChart3 size={16} color={color} />;
    case 16:
      return <Users size={16} color={color} />;
    case 18:
      return <Building2 size={16} color={color} />;
    case 19:
      return <Star size={16} color={color} />;
    default:
      return null;
  }
}

function pickChartType(sectionKey: string): 'bar' | 'donut' {
  const lower = sectionKey.toLowerCase();
  if (
    lower.includes('sector') ||
    lower.includes('district') ||
    lower.includes('share') ||
    lower.includes('gender') ||
    lower.includes('statevs')
  ) {
    return 'donut';
  }
  return 'bar';
}

const KEY_PROJECT_FILTERS: Array<SelectOption<string>> = [
  { label: 'All', value: '0' },
  { label: 'New', value: '1' },
  { label: 'Expansion', value: '3' },
];

function buildProjectMatrixRows(rawList: unknown) {
  const list = Array.isArray(rawList)
    ? (rawList as Array<Record<string, unknown>>)
    : [];
  const findRow = (id: number, fallbackMatch: string) =>
    list.find(
      (r) =>
        Number(r.project_type_id) === id ||
        String(r.project_type_name || '').toLowerCase().includes(fallbackMatch)
    ) || {};

  const newRow = findRow(1, 'new');
  const expRow = findRow(3, 'expansion');
  const reRow = findRow(0, 'housing');

  const dNew = Number(newRow.district || 0);
  const dExp = Number(expRow.district || 0);
  const dRe = Number(reRow.district || 0);

  const sNew = Number(newRow.state || 0);
  const sExp = Number(expRow.state || 0);
  const sRe = Number(reRow.state || 0);

  return [
    {
      level: 'District Level',
      newProjects: dNew,
      expansionProject: dExp,
      realEstate: dRe,
      grandTotal: dNew + dExp + dRe,
    },
    {
      level: 'Invest Punjab (State) Level',
      newProjects: sNew,
      expansionProject: sExp,
      realEstate: sRe,
      grandTotal: sNew + sExp + sRe,
    },
    {
      level: 'Total - State (Punjab)',
      newProjects: dNew + sNew,
      expansionProject: dExp + sExp,
      realEstate: dRe + sRe,
      grandTotal: dNew + dExp + dRe + sNew + sExp + sRe,
    },
  ];
}

function buildOverallStateRows(rawObj: unknown) {
  const d =
    rawObj && typeof rawObj === 'object'
      ? (rawObj as Record<string, unknown>)
      : {};
  const n = (key: string) => Number(d[key] ?? 0) || 0;
  const makeRow = (label: string, prefix: 'District' | 'Ip' | 'State') => {
    const approved = n(`${prefix}Approved`);
    const deemed = n(`${prefix}DeemedApproved`);
    const inDept = n(`${prefix}InProcessDept`);
    const inInvt = n(`${prefix}InProcessInvt`);
    const inTotal = inDept + inInvt;
    const rejected = n(`${prefix}Rejected`);
    const others = n(`${prefix}Other`);
    const grandTotal = approved + deemed + inTotal + rejected + others;
    return {
      level: label,
      approved,
      deemed,
      inDept,
      inInvt,
      inTotal,
      rejected,
      others,
      grandTotal,
    };
  };
  return [
    makeRow('District Level', 'District'),
    makeRow('Invest Punjab (State) Level', 'Ip'),
    makeRow('Total - State (Punjab)', 'State'),
  ];
}

function normalizeSectionRows(val: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(val)) {
    return val.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'));
  }
  if (val && typeof val === 'object') {
    return Object.entries(val as Record<string, unknown>)
      .filter(([, v]) => typeof v === 'number' || typeof v === 'string')
      .map(([k, v]) => ({
        label: k.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').trim(),
        total: Number(v) || 0,
      }));
  }
  return [];
}

export function MisDashboardScreen() {
  const [filters, setFilters] = useState<SearchFiltersData>({
    sectors: [],
    districts: [],
    departments: [],
  });

  // Default stepper is 13: Quick View (Deemed)
  const [stepperId, setStepperId] = useState<number>(13);

  // Default Quick View preset = '5' (Financial Year: All) so all charts show live DB data for UI testing
  const [datePreset, setDatePreset] = useState<string>('5');
  const [finYear, setFinYear] = useState<string>('All');
  const [quickFromDate, setQuickFromDate] = useState<string>('2018-04-01');
  const [quickToDate, setQuickToDate] = useState<string>(new Date().toISOString().slice(0, 10));

  // Stepper 1..19 filter state (default '2020-04-01' so all tabs show live DB data for UI testing)
  const [fromDate, setFromDate] = useState('2020-04-01');
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [districtId, setDistrictId] = useState<number>(0);
  const [departmentId, setDepartmentId] = useState<number>(0);
  const [sectorId, setSectorId] = useState<number>(0);
  const [disttStateId, setDisttStateId] = useState<number>(0);

  const [payload, setPayload] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [highlightsModalOpen, setHighlightsModalOpen] = useState(false);

  // Step 2: Key Projects filter & pagination
  const [keyProjectType, setKeyProjectType] = useState<string>('0');
  const [keyProjectPage, setKeyProjectPage] = useState<number>(1);

  // Step 16: Proposed Employment sub-toggles
  const [empSplitMode, setEmpSplitMode] = useState<'TOTAL' | 'MALE' | 'FEMALE'>('TOTAL');
  const [empGenderMode, setEmpGenderMode] = useState<'TOTAL' | 'DIRECT' | 'INDIRECT'>('TOTAL');

  // Step 19: Ratings & Feedback state
  const [ratingsSummary, setRatingsSummary] = useState<Array<Record<string, unknown>>>([]);
  const [ratingsSearch, setRatingsSearch] = useState('');
  const [ratingsPage, setRatingsPage] = useState(1);
  const [ratingDetailsOpen, setRatingDetailsOpen] = useState(false);
  const [ratingDetailsTitle, setRatingDetailsTitle] = useState('');
  const [ratingDetailsRows, setRatingDetailsRows] = useState<Array<Record<string, unknown>>>([]);
  const [ratingDetailsLoading, setRatingDetailsLoading] = useState(false);

  const loadSection = useCallback(
    async (
      targetStepper: number,
      overrideFDate?: string,
      overrideTDate?: string
    ) => {
      setLoading(true);
      setError(null);
      try {
        const useFDate =
          overrideFDate ?? (targetStepper === 13 ? quickFromDate : fromDate);
        const useTDate =
          overrideTDate ?? (targetStepper === 13 ? quickToDate : toDate);

        if (targetStepper === 19) {
          const rRes = await superAdminService.getRatingsSummary({
            departmentId,
            formId: 0,
            fromDate: useFDate,
            toDate: useTDate,
            negativeno: 2,
          });
          setRatingsSummary(rRes.data || []);
          setPayload({});
          return;
        }

        const res = await superAdminService.getMisDashboard({
          stepperId: targetStepper,
          fDate: useFDate,
          tDate: useTDate,
          districtId: targetStepper === 13 ? 0 : districtId,
          departmentId: targetStepper === 13 ? [0] : [departmentId],
          disttStateId: targetStepper === 13 ? 0 : disttStateId,
          sortBy: 0,
          sectorId: targetStepper === 13 ? 0 : sectorId,
          formId: 0,
        });

        const raw = res.data;
        if (raw && !Array.isArray(raw)) {
          setPayload(raw);
        } else if (Array.isArray(raw) && raw.length > 0) {
          setPayload({ records: raw });
        } else {
          setPayload({});
        }
      } catch (err) {
        const apiErr = err as ApiError;
        setError(apiErr.message || 'Failed to load MIS Dashboard');
      } finally {
        setLoading(false);
      }
    },
    [quickFromDate, quickToDate, fromDate, toDate, districtId, departmentId, disttStateId, sectorId]
  );

  useEffect(() => {
    superAdminService
      .getSearchFilters()
      .then((res) => {
        if (res.success && res.data) setFilters(res.data);
      })
      .catch(() => {});
    const initial = computePresetDates('5', 'All');
    loadSection(13, initial.fDate, initial.tDate);
  }, []);

  const handleSelectStep = (id: number) => {
    setStepperId(id);
    if (id === 13) {
      const dates =
        datePreset === '4'
          ? { fDate: quickFromDate, tDate: quickToDate }
          : computePresetDates(datePreset, finYear);
      setQuickFromDate(dates.fDate);
      setQuickToDate(dates.tDate);
      loadSection(13, dates.fDate, dates.tDate);
    } else {
      loadSection(id, fromDate, toDate);
    }
  };

  const handlePresetChange = (preset: string) => {
    setDatePreset(preset);
    if (preset === '4') return;
    const dates = computePresetDates(preset, finYear);
    setQuickFromDate(dates.fDate);
    setQuickToDate(dates.tDate);
    loadSection(13, dates.fDate, dates.tDate);
  };

  const handleFinYearChange = (fy: string) => {
    setFinYear(fy);
    const dates = computePresetDates('5', fy);
    setQuickFromDate(dates.fDate);
    setQuickToDate(dates.tDate);
    loadSection(13, dates.fDate, dates.tDate);
  };

  // Quick View derived datasets
  const deemedApps = Array.isArray(payload.deemedapplications)
    ? (payload.deemedapplications as Array<Record<string, unknown>>)
    : [];
  const deemedRtba = Array.isArray(payload.deemedapplicationsrtba)
    ? (payload.deemedapplicationsrtba as Array<Record<string, unknown>>)
    : [];
  const above100Cr = Array.isArray(payload.proposedapplicationsabv)
    ? (payload.proposedapplicationsabv as Array<Record<string, unknown>>)
    : [];
  const quickViewCount = deemedApps.length + deemedRtba.length + above100Cr.length;

  const proposedInv = Array.isArray(payload.proposedInvestmentProject)
    ? (payload.proposedInvestmentProject as Array<Record<string, unknown>>).filter(
        (d) => Number(d.project_type_id || 0) > 0
      )
    : [];
  const projectShares = normalizeSectionRows(payload.projectShares);
  const rtbaDistrict = normalizeSectionRows(payload.districtWiseApprInProcRtba);
  const deptWiseStatus = normalizeSectionRows(payload.departmentWiseStatus);
  const stateWiseRows = normalizeSectionRows(payload.stateWiseStatus);
  const timelineRows = normalizeSectionRows(
    Array.isArray(payload.byRCTimelines) ? payload.byRCTimelines[0] : payload.byRCTimelines
  );

  // Exact filter visibility per step matching ftk-dashboard.component.ts
  const showDeptFilter = [4, 5, 14, 15, 18].includes(stepperId);
  const showSearchByFilter = [4, 5].includes(stepperId);
  const showSectorFilter = [16, 18].includes(stepperId);

  // Step 1 & Step 2 shared 3x4 summary matrix
  const matrixRows = useMemo(
    () =>
      stepperId === 1 || stepperId === 2
        ? buildProjectMatrixRows(payload.proposedInvestmentProject)
        : [],
    [payload.proposedInvestmentProject, stepperId]
  );

  const matrixColumns: Array<DataColumn<Record<string, unknown>>> = [
    { key: 'level', header: '', flex: 1.8 },
    { key: 'newProjects', header: 'NEW PROJECTS', flex: 1 },
    { key: 'expansionProject', header: 'EXPANSION PROJECT', flex: 1.1 },
    { key: 'realEstate', header: 'REAL ESTATE', flex: 1 },
    { key: 'grandTotal', header: 'GRAND TOTAL', flex: 1 },
  ];

  // Step 2: Key Projects filtered & paginated list
  const keyProjectsFiltered = useMemo(() => {
    if (stepperId !== 2) return [];
    const list = Array.isArray(payload.proposedInvestmentProjectAppWise)
      ? (payload.proposedInvestmentProjectAppWise as Array<Record<string, unknown>>)
      : [];
    if (keyProjectType === '0') return list;
    return list.filter((app) => String(app.projecttypeid ?? '') === keyProjectType);
  }, [payload.proposedInvestmentProjectAppWise, stepperId, keyProjectType]);

  const keyProjectTotalPages = Math.max(1, Math.ceil(keyProjectsFiltered.length / 5));
  const keyProjectsPaged = useMemo(() => {
    const start = (keyProjectPage - 1) * 5;
    return keyProjectsFiltered
      .slice(start, start + 5)
      .map((app, idx): Record<string, unknown> => ({ ...app, _srNo: start + idx + 1 }));
  }, [keyProjectsFiltered, keyProjectPage]);

  const keyProjectColumns: Array<DataColumn<Record<string, unknown>>> = [
    {
      key: '_srNo',
      header: 'Sr. No.',
      flex: 0.5,
      render: (r) => <Text className="text-xs font-bold text-slate-800">{String(r._srNo)}.</Text>,
    },
    {
      key: 'ipin',
      header: 'PIN',
      flex: 1,
      render: (r) => <Text className="text-xs text-slate-800">{String(r.ipin || '—')}</Text>,
    },
    {
      key: 'companyname',
      header: 'Business Entity Name',
      flex: 1.4,
      render: (r) => (
        <Text className="text-xs text-slate-800" numberOfLines={2}>
          {String(r.companyname || '—')}
        </Text>
      ),
    },
    {
      key: 'projectname',
      header: 'Project Name / District',
      flex: 1.6,
      render: (r) => (
        <View>
          <Text className="text-xs font-medium text-slate-900" numberOfLines={2}>
            {String(r.projectname || '—')}
          </Text>
          <Text className="text-[11px] text-slate-500">
            {String(r.projectdistrictname || '—')}
          </Text>
        </View>
      ),
    },
    {
      key: 'employees',
      header: 'Proposed Employees',
      flex: 1,
      render: (r) => {
        const emp = Number(r.totalmale || 0) + Number(r.totalfemale || 0);
        return <Text className="text-xs text-slate-800">{emp}</Text>;
      },
    },
    {
      key: 'proposedamount',
      header: 'Proposed Amount',
      flex: 1,
      render: (r) => (
        <Text className="text-xs font-semibold text-slate-900">
          {String(r.proposedinvestment ?? r.proposedamount ?? 0)}
        </Text>
      ),
    },
  ];

  // Step 3: Right to Business Act summary table + Grand Total row
  const rtbaTableRows = useMemo(() => {
    if (stepperId !== 3) return [];
    const list = Array.isArray(payload.overallRTBAFormData)
      ? (payload.overallRTBAFormData as Array<Record<string, unknown>>)
      : [];
    const totals = {
      formNameAbbreviation: 'Grand Total',
      StateApproved: 0,
      StateDeemedApproved: 0,
      StateInProcessDept: 0,
      StateInProcessInvt: 0,
      StateRejected: 0,
      StateOther: 0,
      StateTotal: 0,
      _isTotal: true,
    };
    list.forEach((app) => {
      totals.StateApproved += Number(app.StateApproved || 0);
      totals.StateDeemedApproved += Number(app.StateDeemedApproved || 0);
      totals.StateInProcessDept += Number(app.StateInProcessDept || 0);
      totals.StateInProcessInvt += Number(app.StateInProcessInvt || 0);
      totals.StateRejected += Number(app.StateRejected || 0);
      totals.StateOther += Number(app.StateOther || 0);
      totals.StateTotal += Number(app.StateTotal || 0);
    });
    return [...list, totals];
  }, [payload.overallRTBAFormData, stepperId]);

  const rtbaColumns: Array<DataColumn<Record<string, unknown>>> = [
    {
      key: 'formNameAbbreviation',
      header: 'FORM NAME',
      flex: 1.5,
      render: (r) => (
        <Text className="text-xs font-bold text-slate-900">
          {String(r.formNameAbbreviation || '—')}
        </Text>
      ),
    },
    { key: 'StateApproved', header: 'APPROVED', flex: 0.9 },
    { key: 'StateDeemedApproved', header: 'DEEMED', flex: 0.9 },
    { key: 'StateInProcessDept', header: 'IN-PROCESS (DEPT)', flex: 1.1 },
    { key: 'StateInProcessInvt', header: 'IN-PROCESS (INVT)', flex: 1.1 },
    { key: 'StateRejected', header: 'REJECTED', flex: 0.9 },
    { key: 'StateOther', header: 'OTHERS', flex: 0.8 },
    {
      key: 'StateTotal',
      header: 'GRAND TOTAL',
      flex: 1,
      render: (r) => (
        <Text className="text-xs font-bold text-slate-900">{String(r.StateTotal ?? 0)}</Text>
      ),
    },
  ];

  // Step 4 & Step 14: Regulatory / Services Overview summary table
  const overviewStateRows = useMemo(() => {
    if (stepperId !== 4 && stepperId !== 14) return [];
    const allRows = buildOverallStateRows(payload.overallStateData);
    return stepperId === 14 ? allRows.slice(2, 3) : allRows;
  }, [payload.overallStateData, stepperId]);

  const overviewStateColumns: Array<DataColumn<Record<string, unknown>>> = [
    {
      key: 'level',
      header: '',
      flex: 1.7,
      render: (r) => <Text className="text-xs font-bold text-slate-900">{String(r.level)}</Text>,
    },
    { key: 'approved', header: 'APPROVED', flex: 0.9 },
    { key: 'deemed', header: 'DEEMED', flex: 0.9 },
    { key: 'inDept', header: 'AT DEPARTMENT', flex: 1 },
    { key: 'inInvt', header: 'AT INVESTOR', flex: 1 },
    { key: 'inTotal', header: 'IN-PROCESS TOTAL', flex: 1 },
    { key: 'rejected', header: 'REJECTED', flex: 0.9 },
    { key: 'others', header: 'OTHERS', flex: 0.8 },
    {
      key: 'grandTotal',
      header: 'GRAND TOTAL',
      flex: 1,
      render: (r) => (
        <Text className="text-xs font-bold text-slate-900">{String(r.grandTotal ?? 0)}</Text>
      ),
    },
  ];

  // All non-Quick-View sections (both arrays and objects)
  const otherSections = useMemo(() => {
    if (stepperId === 13) return [];
    return Object.entries(payload)
      .map(([key, val]) => ({
        key,
        title:
          SECTION_LABELS[key] ||
          key
            .replace(/([A-Z])/g, ' $1')
            .replace(/_/g, ' ')
            .replace(/^./, (c) => c.toUpperCase()),
        chartType: pickChartType(key),
        rows: normalizeSectionRows(val),
      }))
      .filter((sec) => sec.rows.length > 0);
  }, [payload, stepperId]);

  const districtOptions: Array<SelectOption<number>> = [
    { label: 'All', value: 0 },
    ...filters.districts.map((d) => ({ label: d.districtname, value: d.districtcode })),
  ];

  const departmentOptions: Array<SelectOption<number>> = [
    { label: 'All', value: 0 },
    ...filters.departments.map((d) => ({ label: d.departmentname, value: d.id })),
  ];

  const sectorOptions: Array<SelectOption<number>> = [
    { label: 'All', value: 0 },
    ...filters.sectors.map((s) => ({ label: s.sectorname, value: s.id })),
  ];

  // Step 16: Proposed Employment derived rows
  const empOverviewRows = useMemo(
    () => (stepperId === 16 ? normalizeSectionRows(payload.empoverview) : []),
    [payload.empoverview, stepperId]
  );

  const empOverviewColumns: Array<DataColumn<Record<string, unknown>>> = [
    {
      key: 'gender',
      header: '',
      flex: 1.2,
      render: (r) => <Text className="text-xs font-bold text-slate-900">{String(r.gender || '—')}</Text>,
    },
    { key: 'direct', header: 'DIRECT', flex: 1 },
    { key: 'indirect', header: 'IN DIRECT', flex: 1 },
    {
      key: 'total',
      header: 'TOTAL',
      flex: 1,
      render: (r) => <Text className="text-xs font-bold text-slate-900">{String(r.total ?? 0)}</Text>,
    },
  ];

  const empSplitRows = useMemo(() => {
    const raw = Array.isArray(payload.directindirectgenderpropemp)
      ? (payload.directindirectgenderpropemp[0] as Record<string, unknown> | undefined)
      : undefined;
    if (!raw) return [];
    if (empSplitMode === 'MALE') {
      return [
        { label: 'Direct', total: Number(raw.direct_male || 0) },
        { label: 'Indirect', total: Number(raw.indirect_male || 0) },
      ];
    }
    if (empSplitMode === 'FEMALE') {
      return [
        { label: 'Direct', total: Number(raw.direct_female || 0) },
        { label: 'Indirect', total: Number(raw.indirect_female || 0) },
      ];
    }
    return [
      { label: 'Direct', total: Number(raw.direct_total || 0) },
      { label: 'Indirect', total: Number(raw.indirect_total || 0) },
    ];
  }, [payload.directindirectgenderpropemp, empSplitMode]);

  const empGenderRows = useMemo(() => {
    const raw = Array.isArray(payload.directindirectgenderpropemp)
      ? (payload.directindirectgenderpropemp[0] as Record<string, unknown> | undefined)
      : undefined;
    if (!raw) return [];
    if (empGenderMode === 'DIRECT') {
      return [
        { label: 'Male', total: Number(raw.direct_male || 0) },
        { label: 'Female', total: Number(raw.direct_female || 0) },
      ];
    }
    if (empGenderMode === 'INDIRECT') {
      return [
        { label: 'Male', total: Number(raw.indirect_male || 0) },
        { label: 'Female', total: Number(raw.indirect_female || 0) },
      ];
    }
    return [
      { label: 'Male', total: Number(raw.total_male || 0) },
      { label: 'Female', total: Number(raw.total_female || 0) },
    ];
  }, [payload.directindirectgenderpropemp, empGenderMode]);

  // Step 19: Ratings & Feedback KPI calculations + search/pagination
  const ratingsKpis = useMemo(() => {
    let totalClearances = 0;
    let weightedRatingSum = 0;
    let negTotal = 0;
    const stars = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    ratingsSummary.forEach((row) => {
      const cnt = Number(row.totalClearances || 0);
      const avg = Number(row.avgRating || 0);
      const neg = Number(row.negativeFeedbackCount || 0);
      totalClearances += cnt;
      weightedRatingSum += cnt * avg;
      negTotal += neg;
      stars[5] += Number(row.star5 || 0);
      stars[4] += Number(row.star4 || 0);
      stars[3] += Number(row.star3 || 0);
      stars[2] += Number(row.star2 || 0);
      stars[1] += Number(row.star1 || 0);
    });

    const overallAvg = totalClearances > 0 ? (weightedRatingSum / totalClearances).toFixed(1) : '0.0';
    const negRatio = totalClearances > 0 ? ((negTotal / totalClearances) * 100).toFixed(1) : '0.0';
    const starList = [5, 4, 3, 2, 1].map((s) => {
      const count = stars[s as 1 | 2 | 3 | 4 | 5];
      const pct = totalClearances > 0 ? Math.round((count / totalClearances) * 1000) / 10 : 0;
      return { star: s, count, pct };
    });

    return { totalClearances, overallAvg, negRatio, starList };
  }, [ratingsSummary]);

  const ratingsFiltered = useMemo(() => {
    const q = ratingsSearch.trim().toLowerCase();
    if (!q) return ratingsSummary;
    return ratingsSummary.filter(
      (r) =>
        String(r.department || '').toLowerCase().includes(q) ||
        String(r.serviceName || '').toLowerCase().includes(q) ||
        String(r.avgRating || '').toLowerCase().includes(q)
    );
  }, [ratingsSummary, ratingsSearch]);

  const ratingsTotalPages = Math.max(1, Math.ceil(ratingsFiltered.length / 25));
  const ratingsPaged = useMemo(() => {
    const start = (ratingsPage - 1) * 25;
    return ratingsFiltered
      .slice(start, start + 25)
      .map((r, idx): Record<string, unknown> => ({ ...r, _srNo: start + idx + 1 }));
  }, [ratingsFiltered, ratingsPage]);

  const openRatingDrilldown = async (row: Record<string, unknown>) => {
    setRatingDetailsTitle(`${String(row.department || '')} — ${String(row.serviceName || '')}`);
    setRatingDetailsOpen(true);
    setRatingDetailsLoading(true);
    try {
      const res = await superAdminService.getRatingsDetails({
        departmentId: Number(row.departmentid || 0),
        formId: Number(row.formid || 0),
        fromDate,
        toDate,
      });
      setRatingDetailsRows(res.data || []);
    } catch {
      setRatingDetailsRows([]);
    } finally {
      setRatingDetailsLoading(false);
    }
  };

  const ratingsColumns: Array<DataColumn<Record<string, unknown>>> = [
    {
      key: '_srNo',
      header: 'SR.NO.',
      flex: 0.5,
      render: (r) => <Text className="text-xs font-semibold text-slate-700">{String(r._srNo)}.</Text>,
    },
    {
      key: 'department',
      header: 'DEPARTMENT NAME',
      flex: 1.5,
      render: (r) => (
        <Text className="text-xs text-slate-800" numberOfLines={2}>
          {String(r.department || '—')}
        </Text>
      ),
    },
    {
      key: 'serviceName',
      header: 'SERVICE NAME',
      flex: 1.8,
      render: (r) => (
        <Text className="text-xs text-slate-800" numberOfLines={2}>
          {String(r.serviceName || '—')}
        </Text>
      ),
    },
    {
      key: 'totalClearances',
      header: 'TOTAL CLEARANCES',
      flex: 0.9,
      render: (r) => (
        <View className="h-7 w-7 rounded-full bg-amber-400 items-center justify-center">
          <Text className="text-xs font-bold text-slate-900">{String(r.totalClearances ?? 0)}</Text>
        </View>
      ),
    },
    {
      key: 'avgRating',
      header: 'AVG RATING',
      flex: 0.9,
      render: (r) => {
        const avg = Number(r.avgRating || 0);
        return (
          <StatusBadge
            label={`★ ${avg.toFixed(1)}`}
            variant={avg <= 2 ? 'danger' : 'success'}
          />
        );
      },
    },
    {
      key: 'negativeFeedbackCount',
      header: 'NEGATIVE FEEDBACK',
      flex: 1,
      render: (r) => {
        const cnt = Number(r.negativeFeedbackCount || 0);
        const pct = Number(r.negativeFeedbackPercentage || 0);
        return (
          <StatusBadge
            label={`${pct}% (${cnt})`}
            variant={cnt > 0 ? 'danger' : 'neutral'}
          />
        );
      },
    },
    {
      key: 'status',
      header: 'STATUS',
      flex: 1,
      render: (r) => {
        const avg = Number(r.avgRating || 0);
        const neg = Number(r.negativeFeedbackPercentage || 0);
        const action = avg <= 2 || neg > 25;
        return (
          <StatusBadge
            label={action ? 'Action Required' : 'Good'}
            variant={action ? 'danger' : 'success'}
          />
        );
      },
    },
  ];

  const activeStep = MIS_STEPS.find((s) => s.id === stepperId) || MIS_STEPS[0];

  return (
    <SuperAdminShell
      activeKey="mis"
      title="FastTrack MIS Dashboard"
      subtitle="Quick View, Proposed Investment, RTBA, Regulatory, Services, Employment & Incentive"
    >
      {/* 1. ALL 11 Stepper Boxes AT THE TOP */}
      <View className="mb-4 flex-row flex-wrap gap-2.5">
        {MIS_STEPS.map((step) => {
          const active = step.id === stepperId;
          return (
            <Pressable
              key={step.id}
              onPress={() => handleSelectStep(step.id)}
              className={`min-w-[104px] flex-1 basis-[30%] sm:basis-[22%] md:basis-[13%] rounded-2xl border p-2.5 items-center justify-between ${
                active
                  ? 'bg-primary/5 border-primary'
                  : 'bg-white border-slate-200'
              }`}
            >
              <View className="relative">
                <View
                  className={`h-9 w-9 rounded-full items-center justify-center ${
                    active ? 'bg-primary' : 'bg-slate-200'
                  }`}
                >
                  {step.shortCode ? (
                    <Text
                      className={`text-[10px] font-bold ${
                        active ? 'text-white' : 'text-primary'
                      }`}
                    >
                      {step.shortCode}
                    </Text>
                  ) : (
                    renderStepIcon(step.id, active)
                  )}
                </View>
                {step.id === 13 && quickViewCount > 0 ? (
                  <View className="absolute -top-1 -right-2 rounded-full bg-red-600 px-1.5 py-0.5">
                    <Text className="text-[9px] font-bold text-white">{quickViewCount}</Text>
                  </View>
                ) : null}
              </View>
              <Text
                className={`mt-2 text-[11px] text-center font-semibold ${
                  active ? 'text-primary' : 'text-slate-700'
                }`}
                numberOfLines={2}
              >
                {step.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 2. Filters BELOW the 11 Stepper Tabs (only step-relevant fields!) */}
      {stepperId !== 13 ? (
        <Card title={`${activeStep.label} — Filters`} className="mb-4">
          <View className="gap-3">
            <View className="flex-row flex-wrap gap-3">
              <View className="flex-1 min-w-[150px]">
                <DatePicker label="From Date" value={fromDate} onChangeText={setFromDate} />
              </View>
              <View className="flex-1 min-w-[150px]">
                <DatePicker label="To Date" value={toDate} onChangeText={setToDate} />
              </View>
              <View className="flex-1 min-w-[180px]">
                <Dropdown
                  label="District Name"
                  value={districtId}
                  options={districtOptions}
                  onChange={setDistrictId}
                />
              </View>
            </View>

            {showDeptFilter || showSectorFilter || showSearchByFilter ? (
              <View className="flex-row flex-wrap gap-3">
                {showDeptFilter ? (
                  <View className="flex-1 min-w-[180px]">
                    <Dropdown
                      label="Department Name"
                      value={departmentId}
                      options={departmentOptions}
                      onChange={setDepartmentId}
                    />
                  </View>
                ) : null}
                {showSectorFilter ? (
                  <View className="flex-1 min-w-[180px]">
                    <Dropdown
                      label="Sector Name"
                      value={sectorId}
                      options={sectorOptions}
                      onChange={setSectorId}
                    />
                  </View>
                ) : null}
                {showSearchByFilter ? (
                  <View className="flex-1 min-w-[180px]">
                    <Dropdown
                      label="Search By"
                      value={disttStateId}
                      options={SEARCH_BY_OPTIONS}
                      onChange={setDisttStateId}
                    />
                  </View>
                ) : null}
              </View>
            ) : null}

            <View className="flex-row justify-end">
              <Button
                title="Apply Filters"
                size="sm"
                loading={loading}
                onPress={() => loadSection(stepperId, fromDate, toDate)}
              />
            </View>
          </View>
        </Card>
      ) : null}

      {/* 3. Active Section Data (Graph + Table Toggle) */}
      {stepperId === 13 ? (
        <View className="gap-4">
          {quickViewCount > 0 ? (
            <Pressable
              onPress={() => setHighlightsModalOpen(true)}
              className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 flex-row items-center justify-between gap-2"
            >
              <View className="flex-row items-center gap-2 flex-1">
                <AlertTriangle size={16} color="#B45309" />
                <Text className="text-xs font-semibold text-amber-900 flex-1" numberOfLines={2}>
                  Today&apos;s Highlights: {deemedApps.length} Deemed • {deemedRtba.length} RTBA Deemed • {above100Cr.length} Above 100 Cr.
                </Text>
              </View>
              <Text className="text-xs font-bold text-primary">View</Text>
            </Pressable>
          ) : null}

          <Card
            title="Quick View"
            subtitle={`Showing metrics for ${quickFromDate} to ${quickToDate}`}
          >
            <View className="gap-3">
              <RadioGroup
                horizontal
                value={datePreset}
                options={QUICK_DATE_PRESETS}
                onChange={handlePresetChange}
              />

              {datePreset === '4' ? (
                <View className="flex-row flex-wrap items-end gap-3 pt-1">
                  <View className="flex-1 min-w-[150px]">
                    <DatePicker
                      label="From Date"
                      value={quickFromDate}
                      onChangeText={setQuickFromDate}
                    />
                  </View>
                  <View className="flex-1 min-w-[150px]">
                    <DatePicker
                      label="To Date"
                      value={quickToDate}
                      onChangeText={setQuickToDate}
                    />
                  </View>
                  <Button
                    title="Apply"
                    size="sm"
                    leftIcon={<Calendar size={14} color="#FFFFFF" />}
                    onPress={() => loadSection(13, quickFromDate, quickToDate)}
                  />
                </View>
              ) : null}

              {datePreset === '5' ? (
                <View className="max-w-[240px] pt-1">
                  <Dropdown
                    label="Financial Year"
                    value={finYear}
                    options={FIN_YEAR_OPTIONS}
                    onChange={handleFinYearChange}
                  />
                </View>
              ) : null}
            </View>
          </Card>

          {loading ? (
            <Loader label="Loading Quick View..." />
          ) : error ? (
            <ErrorState
              message={error}
              onRetry={() => loadSection(13, quickFromDate, quickToDate)}
            />
          ) : (
            <View className="gap-4">
              <View className="flex-row flex-wrap gap-4">
                <ChartOrTableCard
                  title="Proposed Investments"
                  rows={proposedInv}
                  chartType="bar"
                />
                <ChartOrTableCard
                  title="Project Share Breakdown"
                  rows={projectShares}
                  chartType="donut"
                />
              </View>

              <View className="flex-row flex-wrap gap-4">
                <ChartOrTableCard
                  title="District wise RTBA Investment"
                  rows={rtbaDistrict}
                  chartType="bar"
                />
                <ChartOrTableCard
                  title="Regulatory Application Status"
                  rows={stateWiseRows}
                  chartType="bar"
                />
              </View>

              <View className="flex-row flex-wrap gap-4">
                <ChartOrTableCard
                  title="Department wise Regulatory Application Status"
                  rows={deptWiseStatus}
                  chartType="bar"
                />
                <ChartOrTableCard
                  title="In-Process Time Limits"
                  rows={timelineRows}
                  chartType="bar"
                />
              </View>

              <View className="items-end px-1">
                <Text className="text-xs text-slate-600">
                  <Text className="font-bold text-slate-900">* Others: </Text>
                  Deactivated, Closed, withdrawn
                </Text>
              </View>
            </View>
          )}
        </View>
      ) : loading ? (
        <Loader label={`Loading ${activeStep.label}...`} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadSection(stepperId)} />
      ) : stepperId === 1 ? (
        <View className="gap-4">
          <Card
            title="Proposed Investment (Project)"
            rightAction={<Text className="text-xs font-bold text-slate-600">* in Numbers</Text>}
          >
            <DataTable
              data={matrixRows}
              columns={matrixColumns}
              keyExtractor={(r) => String(r.level)}
            />
          </Card>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="Proposed Investments (No. of Projects)"
              rows={normalizeSectionRows(payload.proposedInvestmentProject)}
              chartType="bar"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="Sectoral Breakdown of Investments"
              rows={normalizeSectionRows(payload.sectoralBreakdown)}
              chartType="donut"
              emptyText="No Data to Display"
            />
          </View>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="District-wise Breakdown of Investments"
              rows={normalizeSectionRows(payload.districts)}
              chartType="donut"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="Project Share Breakdown"
              rows={normalizeSectionRows(payload.projectShares)}
              chartType="donut"
              emptyText="No Data to Display"
            />
          </View>
        </View>
      ) : stepperId === 2 ? (
        <View className="gap-4">
          <Card
            title="Proposed Investment (Amount)"
            rightAction={<Text className="text-xs font-bold text-slate-600">* ₹ in Crore</Text>}
          >
            <DataTable
              data={matrixRows}
              columns={matrixColumns}
              keyExtractor={(r) => String(r.level)}
            />
          </Card>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="Proposed Investments"
              rows={normalizeSectionRows(payload.proposedInvestmentProject)}
              chartType="bar"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="Sectoral Breakdown of Investments"
              rows={normalizeSectionRows(payload.sectoralBreakdown)}
              chartType="donut"
              emptyText="No Data to Display"
            />
          </View>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="District wise Breakdown of Investments (₹ in Crore)"
              rows={normalizeSectionRows(payload.districts)}
              chartType="donut"
              emptyText="No Data to Display"
            />
            <Card
              title="Key Projects"
              rightAction={<Text className="text-xs font-bold text-slate-600">* ₹ in Crore</Text>}
              className="flex-1 min-w-[300px]"
            >
              <View className="gap-3">
                <RadioGroup
                  horizontal
                  value={keyProjectType}
                  options={KEY_PROJECT_FILTERS}
                  onChange={(val) => {
                    setKeyProjectType(val);
                    setKeyProjectPage(1);
                  }}
                />
                <DataTable
                  data={keyProjectsPaged}
                  columns={keyProjectColumns}
                  keyExtractor={(r, idx) => String(r.ipin || idx)}
                  showHeadersWhenEmpty
                  emptyTitle="No Key Projects found"
                  emptyDescription="No matching projects for the selected filter."
                />
                <Pagination
                  page={keyProjectPage}
                  totalPages={keyProjectTotalPages}
                  onPageChange={setKeyProjectPage}
                />
              </View>
            </Card>
          </View>
        </View>
      ) : stepperId === 3 ? (
        <View className="gap-4">
          <Card
            title="Right to Business Act"
            rightAction={<Text className="text-xs font-bold text-slate-600">* in Numbers</Text>}
          >
            <DataTable
              data={rtbaTableRows}
              columns={rtbaColumns}
              keyExtractor={(r, idx) => String(r.formNameAbbreviation || idx)}
            />
          </Card>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="District wise In-Process RTBA"
              rows={normalizeSectionRows(payload.applicationInProcessStatus)}
              chartType="bar"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="District wise Rejected RTBA"
              rows={normalizeSectionRows(payload.distWiseAppRejectedStatus)}
              chartType="donut"
              emptyText="No Data to Display"
            />
          </View>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="District wise RTBA Investment"
              rows={normalizeSectionRows(payload.districtWiseApprInProcRtba)}
              chartType="bar"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="RTBA Form wise Investment"
              rows={normalizeSectionRows(payload.formWiseApprInProcRtba)}
              chartType="bar"
              emptyText="No Data to Display"
            />
          </View>

          <ChartOrTableCard
            title="District wise Approved RTBA"
            rows={normalizeSectionRows(payload.applicationApprovedStatus)}
            chartType="bar"
            emptyText="No Data to Display"
          />
        </View>
      ) : stepperId === 4 || stepperId === 14 ? (
        <View className="gap-4">
          <Card
            title={stepperId === 4 ? 'Regulatory (Overview)' : 'Services (Overview)'}
            rightAction={<Text className="text-xs font-bold text-slate-600">* in Numbers</Text>}
          >
            <DataTable
              data={overviewStateRows}
              columns={overviewStateColumns}
              keyExtractor={(r) => String(r.level)}
            />
          </Card>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title={
                stepperId === 4
                  ? 'Regulatory Application Status'
                  : 'Services Application Status'
              }
              rows={normalizeSectionRows(payload.stateWiseStatus)}
              chartType="bar"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title={
                stepperId === 4
                  ? 'Department wise Regulatory Application Status'
                  : 'Department wise Services Application Status'
              }
              rows={normalizeSectionRows(payload.departmentWiseStatus)}
              chartType="bar"
              emptyText="No Data to Display"
            />
          </View>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title={
                stepperId === 4
                  ? 'District wise Regulatory Application Status'
                  : 'District wise Services Application Status'
              }
              rows={normalizeSectionRows(payload.districtWiseStatus)}
              chartType="bar"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="In-Process Time Limits"
              rows={normalizeSectionRows(
                Array.isArray(payload.byRCTimelines)
                  ? payload.byRCTimelines[0]
                  : payload.byRCTimelines
              )}
              chartType="bar"
              emptyText="No Data to Display"
            />
          </View>
        </View>
      ) : stepperId === 5 ? (
        <View className="flex-row flex-wrap gap-4">
          {[
            {
              title: 'Approved Applications',
              rows: normalizeSectionRows((payload.approved as Record<string, unknown> | undefined)?.byLevel),
              chartType: 'donut' as const,
            },
            {
              title: 'Department wise Approved Applications',
              rows: normalizeSectionRows((payload.approved as Record<string, unknown> | undefined)?.byDepartment),
              chartType: 'bar' as const,
            },
            {
              title: 'District wise Approved Applications',
              rows: normalizeSectionRows((payload.approved as Record<string, unknown> | undefined)?.byDistrict),
              chartType: 'bar' as const,
            },
            {
              title: 'In-Process Applications',
              rows: normalizeSectionRows((payload.inProcess as Record<string, unknown> | undefined)?.byLevel),
              chartType: 'donut' as const,
            },
            {
              title: 'Department wise In-Process Applications',
              rows: normalizeSectionRows((payload.inProcess as Record<string, unknown> | undefined)?.byDepartment),
              chartType: 'bar' as const,
            },
            {
              title: 'District wise In-Process Applications',
              rows: normalizeSectionRows((payload.inProcess as Record<string, unknown> | undefined)?.byDistrict),
              chartType: 'bar' as const,
            },
            {
              title: 'In-Process Time Limits',
              rows: normalizeSectionRows(
                (() => {
                  const tl = (payload.inProcess as Record<string, unknown> | undefined)?.byRCTimelines;
                  return Array.isArray(tl) ? tl[0] : tl;
                })()
              ),
              chartType: 'bar' as const,
            },
            {
              title: 'In-Process Applications (Investor & Department wise)',
              rows: normalizeSectionRows(
                (payload.inProcess as Record<string, unknown> | undefined)?.byInvtDeptStateDist
              ),
              chartType: 'bar' as const,
            },
            {
              title: 'Deemed Approval',
              rows: normalizeSectionRows(
                (payload.deemedApproved as Record<string, unknown> | undefined)?.byLevel
              ),
              chartType: 'donut' as const,
            },
            {
              title: 'Department wise Deemed Approvals',
              rows: normalizeSectionRows(
                (payload.deemedApproved as Record<string, unknown> | undefined)?.byDepartment
              ),
              chartType: 'bar' as const,
            },
            {
              title: 'District wise Deemed Approvals',
              rows: normalizeSectionRows(
                (payload.deemedApproved as Record<string, unknown> | undefined)?.byDistrict
              ),
              chartType: 'bar' as const,
            },
            {
              title: 'Rejected Applications',
              rows: normalizeSectionRows((payload.rejected as Record<string, unknown> | undefined)?.byLevel),
              chartType: 'donut' as const,
            },
            {
              title: 'Department wise Rejected Applications',
              rows: normalizeSectionRows(
                (payload.rejected as Record<string, unknown> | undefined)?.byDepartment
              ),
              chartType: 'bar' as const,
            },
            {
              title: 'District wise Rejected Applications',
              rows: normalizeSectionRows((payload.rejected as Record<string, unknown> | undefined)?.byDistrict),
              chartType: 'bar' as const,
            },
            {
              title: 'Sector wise Rejected Applications',
              rows: normalizeSectionRows(
                (payload.rejected as Record<string, unknown> | undefined)?.rejectedSectorWise
              ),
              chartType: 'donut' as const,
            },
          ].map((card) => (
            <ChartOrTableCard
              key={card.title}
              title={card.title}
              rows={card.rows}
              chartType={card.chartType}
              emptyText="No Data to Display"
            />
          ))}
        </View>
      ) : stepperId === 15 ? (
        <View className="flex-row flex-wrap gap-4">
          {[
            {
              title: 'Department wise Approved Applications',
              rows: normalizeSectionRows((payload.approved as Record<string, unknown> | undefined)?.byDepartment),
              chartType: 'bar' as const,
            },
            {
              title: 'District wise Approved Applications',
              rows: normalizeSectionRows((payload.approved as Record<string, unknown> | undefined)?.byDistrict),
              chartType: 'bar' as const,
            },
            {
              title: 'Department wise In-Process Applications',
              rows: normalizeSectionRows((payload.inProcess as Record<string, unknown> | undefined)?.byDepartment),
              chartType: 'bar' as const,
            },
            {
              title: 'District wise In-Process Applications',
              rows: normalizeSectionRows((payload.inProcess as Record<string, unknown> | undefined)?.byDistrict),
              chartType: 'bar' as const,
            },
            {
              title: 'In-Process Time Limits',
              rows: normalizeSectionRows(
                (() => {
                  const tl = (payload.inProcess as Record<string, unknown> | undefined)?.byRCTimelines;
                  return Array.isArray(tl) ? tl[0] : tl;
                })()
              ),
              chartType: 'bar' as const,
            },
            {
              title: 'Department wise Deemed Approvals',
              rows: normalizeSectionRows(
                (payload.deemedApproved as Record<string, unknown> | undefined)?.byDepartment
              ),
              chartType: 'bar' as const,
            },
            {
              title: 'District wise Deemed Approvals',
              rows: normalizeSectionRows(
                (payload.deemedApproved as Record<string, unknown> | undefined)?.byDistrict
              ),
              chartType: 'bar' as const,
            },
            {
              title: 'Department wise Rejected Applications',
              rows: normalizeSectionRows(
                (payload.rejected as Record<string, unknown> | undefined)?.byDepartment
              ),
              chartType: 'bar' as const,
            },
            {
              title: 'District wise Rejected Applications',
              rows: normalizeSectionRows((payload.rejected as Record<string, unknown> | undefined)?.byDistrict),
              chartType: 'bar' as const,
            },
            {
              title: 'Sector wise Rejected Applications',
              rows: normalizeSectionRows(
                (payload.rejected as Record<string, unknown> | undefined)?.rejectedSectorWise
              ),
              chartType: 'donut' as const,
            },
          ].map((card) => (
            <ChartOrTableCard
              key={card.title}
              title={card.title}
              rows={card.rows}
              chartType={card.chartType}
              emptyText="No Data to Display"
            />
          ))}
        </View>
      ) : stepperId === 16 ? (
        <View className="gap-4">
          <Card
            title="Proposed Employment"
            rightAction={<Text className="text-xs font-bold text-slate-600">* in Numbers</Text>}
          >
            <DataTable
              data={empOverviewRows}
              columns={empOverviewColumns}
              keyExtractor={(r, idx) => String(r.gender || idx)}
            />
          </Card>

          <View className="flex-row flex-wrap gap-4">
            <View className="flex-1 min-w-[300px] gap-2">
              <RadioGroup
                horizontal
                value={empSplitMode}
                options={[
                  { label: 'TOTAL', value: 'TOTAL' },
                  { label: 'MALE', value: 'MALE' },
                  { label: 'FEMALE', value: 'FEMALE' },
                ]}
                onChange={setEmpSplitMode}
              />
              <ChartOrTableCard
                title="Direct vs Indirect Employment"
                rows={empSplitRows}
                chartType="bar"
                emptyText="No Data to Display"
              />
            </View>

            <View className="flex-1 min-w-[300px] gap-2">
              <RadioGroup
                horizontal
                value={empGenderMode}
                options={[
                  { label: 'TOTAL', value: 'TOTAL' },
                  { label: 'DIRECT', value: 'DIRECT' },
                  { label: 'INDIRECT', value: 'INDIRECT' },
                ]}
                onChange={setEmpGenderMode}
              />
              <ChartOrTableCard
                title="Gender-wise Employment Distribution"
                rows={empGenderRows}
                chartType="donut"
                emptyText="No Data to Display"
              />
            </View>
          </View>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="Sector Level Employment Statistics"
              rows={normalizeSectionRows(payload.sectorwisepropemp)}
              chartType="donut"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="District Level Employment Statistics"
              rows={normalizeSectionRows(payload.districtwisepropemp)}
              chartType="donut"
              emptyText="No Data to Display"
            />
          </View>
        </View>
      ) : stepperId === 18 ? (
        <View className="gap-4">
          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="Application Status Overview"
              rows={normalizeSectionRows(payload.incentiveoverview)}
              chartType="bar"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="Sector-wise Distribution"
              rows={normalizeSectionRows(payload.incentivesectorwise)}
              chartType="donut"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="District-wise Distribution"
              rows={normalizeSectionRows(payload.incentivedistrictwise)}
              chartType="donut"
              emptyText="No Data to Display"
            />
          </View>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="District-wise Status Breakdown"
              rows={normalizeSectionRows(payload.fidistrictwisebreakdown)}
              chartType="bar"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="Sector-wise Status Breakdown"
              rows={normalizeSectionRows(payload.fisectorwisebreakdown)}
              chartType="bar"
              emptyText="No Data to Display"
            />
          </View>

          <View className="flex-row flex-wrap gap-4">
            <ChartOrTableCard
              title="Incentive Type-wise Status Breakdown"
              rows={normalizeSectionRows(payload.fitypewisestatusbreakdown)}
              chartType="bar"
              emptyText="No Data to Display"
            />
            <ChartOrTableCard
              title="State vs District Split"
              rows={normalizeSectionRows(payload.fistatevsdistrict)}
              chartType="bar"
              emptyText="No Data to Display"
            />
          </View>

          <View className="items-end px-1">
            <Text className="text-xs text-slate-600">
              <Text className="font-bold text-slate-900">* Others: </Text>
              Deactivated, Closed, withdrawn
            </Text>
          </View>
        </View>
      ) : stepperId === 19 ? (
        <View className="gap-4">
          {/* 4 Top KPI Cards matching Ratings & Feedback */}
          <View className="flex-row flex-wrap gap-3">
            <View className="flex-1 min-w-[180px] rounded-2xl bg-white border border-slate-200 p-4 justify-between">
              <Text className="text-[11px] font-bold text-slate-500 uppercase">
                TOTAL CLEARANCES RATED
              </Text>
              <Text className="my-2 text-3xl font-bold text-slate-900">
                {ratingsKpis.totalClearances}
              </Text>
              <StatusBadge label="Approved Clearances" variant="success" />
            </View>

            <View className="flex-1 min-w-[180px] rounded-2xl bg-white border border-slate-200 p-4 justify-between">
              <Text className="text-[11px] font-bold text-slate-500 uppercase">
                OVERALL AVERAGE RATING
              </Text>
              <View className="flex-row items-baseline gap-1 my-2">
                <Text className="text-3xl font-bold text-slate-900">{ratingsKpis.overallAvg}</Text>
                <Text className="text-sm font-semibold text-slate-400">/ 5.0</Text>
              </View>
              <View className="flex-row gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={14}
                    color={s <= Math.round(Number(ratingsKpis.overallAvg)) ? '#F59E0B' : '#CBD5E1'}
                    fill={s <= Math.round(Number(ratingsKpis.overallAvg)) ? '#F59E0B' : 'none'}
                  />
                ))}
              </View>
            </View>

            <View className="flex-1 min-w-[180px] rounded-2xl bg-white border border-slate-200 p-4 justify-between">
              <Text className="text-[11px] font-bold text-slate-500 uppercase">
                NEGATIVE FEEDBACK RATIO (≤ 2 ★)
              </Text>
              <Text className="my-2 text-3xl font-bold text-slate-900">
                {ratingsKpis.negRatio}%
              </Text>
              <StatusBadge
                label={Number(ratingsKpis.negRatio) <= 15 ? 'Optimal Range' : 'Needs Attention'}
                variant={Number(ratingsKpis.negRatio) <= 15 ? 'neutral' : 'danger'}
              />
            </View>

            <View className="flex-1 min-w-[230px] rounded-2xl bg-white border border-slate-200 p-4">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-[11px] font-bold text-slate-500 uppercase">
                  RATING DISTRIBUTION
                </Text>
                <Text className="text-[11px] text-slate-400">1 - 5 Stars</Text>
              </View>
              <View className="gap-1.5">
                {ratingsKpis.starList.map((item) => (
                  <View key={item.star} className="flex-row items-center gap-2">
                    <Text className="text-[11px] font-bold text-slate-700 w-7">
                      {item.star} ★
                    </Text>
                    <View className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <View
                        className={`h-full rounded-full ${
                          item.star >= 4
                            ? 'bg-emerald-500'
                            : item.star === 3
                              ? 'bg-amber-400'
                              : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.max(item.count > 0 ? 6 : 0, item.pct)}%` }}
                      />
                    </View>
                    <Text className="text-[11px] font-semibold text-slate-700 w-16 text-right">
                      {item.count} ({item.pct}%)
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Department & Service wise Ratings Table */}
          <Card
            title="Department & Service wise Ratings"
            subtitle="Real-time investor feedback & ratings summary"
            rightAction={
              <View className="w-64">
                <SearchInput
                  value={ratingsSearch}
                  onChangeText={(t) => {
                    setRatingsSearch(t);
                    setRatingsPage(1);
                  }}
                  placeholder="Search By Department or Service..."
                />
              </View>
            }
          >
            <DataTable
              data={ratingsPaged}
              columns={ratingsColumns}
              keyExtractor={(r, idx) => `${r.departmentid}-${r.formid}-${idx}`}
              onRowPress={openRatingDrilldown}
              showHeadersWhenEmpty
              emptyTitle="No ratings feedback records found"
            />
            <Pagination
              page={ratingsPage}
              totalPages={ratingsTotalPages}
              onPageChange={setRatingsPage}
            />
            <Text className="mt-2 text-[11px] text-slate-500">
              Click any row above to inspect specific feedback comments for that service.
            </Text>
          </Card>
        </View>
      ) : otherSections.length === 0 ? (
        <EmptyState
          title={`No records for ${activeStep.label}`}
          description="Try adjusting the date range, district, or department filters."
        />
      ) : (
        <View className="flex-row flex-wrap gap-4">
          {otherSections.map((sec) => (
            <ChartOrTableCard
              key={sec.key}
              title={sec.title}
              rows={sec.rows}
              chartType={sec.chartType}
            />
          ))}
        </View>
      )}

      <AppModal
        visible={highlightsModalOpen}
        title="Today's Important Highlights"
        onClose={() => setHighlightsModalOpen(false)}
        footer={
          <Button
            title="Close"
            variant="outline"
            size="sm"
            onPress={() => setHighlightsModalOpen(false)}
          />
        }
      >
        <View className="gap-3">
          {[
            { label: 'Deemed to be applications', items: deemedApps },
            { label: 'Deemed to be RTBA Applications', items: deemedRtba },
            { label: 'Proposed Investment above 100 cr.', items: above100Cr },
          ].map((group) => (
            <View key={group.label} className="rounded-xl border border-slate-200 p-3">
              <View className="flex-row items-center gap-2">
                <FileText size={14} color={colors.primary.DEFAULT} />
                <Text className="text-xs font-bold text-slate-900">
                  {group.label} ({group.items.length})
                </Text>
              </View>
            </View>
          ))}
        </View>
      </AppModal>

      <AppModal
        visible={ratingDetailsOpen}
        title={ratingDetailsTitle || 'Service Feedback Details'}
        onClose={() => setRatingDetailsOpen(false)}
        footer={
          <Button
            title="Close"
            variant="outline"
            size="sm"
            onPress={() => setRatingDetailsOpen(false)}
          />
        }
      >
        {ratingDetailsLoading ? (
          <Loader label="Loading feedback comments..." />
        ) : ratingDetailsRows.length === 0 ? (
          <Text className="text-xs text-slate-500 py-4 text-center">
            No feedback comments found for this service.
          </Text>
        ) : (
          <View className="gap-2.5">
            {ratingDetailsRows.map((item, idx) => (
              <View key={String(item.id || idx)} className="rounded-xl border border-slate-200 p-3">
                <View className="flex-row items-center justify-between">
                  <Text className="text-xs font-bold text-slate-900">
                    PIN: {String(item.ipin || '—')}
                  </Text>
                  <StatusBadge
                    label={`★ ${String(item.rating ?? 0)}`}
                    variant={Number(item.rating || 0) <= 2 ? 'danger' : 'success'}
                  />
                </View>
                <Text className="mt-1 text-xs text-slate-700">
                  {String(item.citizenRemarks || 'No written remarks')}
                </Text>
              </View>
            ))}
          </View>
        )}
      </AppModal>
    </SuperAdminShell>
  );
}
