import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { BarChart3, Maximize2, PieChart as PieIcon, Table2 } from 'lucide-react-native';
import { colors } from '../../theme/tokens';
import { Button } from './Button';
import { Card } from './Card';
import { DataTable, type DataColumn } from './DataTable';
import { AppModal } from './Modal';

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

const CHART_PALETTE = [
  '#1D4ED8',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#6366F1',
];

function pickBarColor(label: string, idx: number): string {
  const lower = label.toLowerCase();
  if (lower.includes('approv')) return '#059669';
  if (lower.includes('deem')) return '#F59E0B';
  if (lower.includes('process') || lower.includes('pending')) return '#0EA5E9';
  if (lower.includes('reject')) return '#DC2626';
  return CHART_PALETTE[idx % CHART_PALETTE.length];
}

export function ModernBarChart({
  data,
  height = 210,
  maxItems = 8,
}: {
  data: ChartDatum[];
  height?: number;
  maxItems?: number;
}) {
  const items = data.slice(0, maxItems);
  const maxVal = Math.max(1, ...items.map((d) => d.value));
  const chartW = Math.max(300, items.length * 64);
  const padTop = 24;
  const padBottom = 42;
  const plotH = height - padTop - padBottom;
  const barW = Math.min(38, Math.max(20, Math.floor((chartW - 40) / Math.max(1, items.length) - 18)));

  return (
    <View className="w-full items-center">
      <Svg width="100%" height={height} viewBox={`0 0 ${chartW} ${height}`}>
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = padTop + plotH * (1 - ratio);
          return (
            <Line
              key={idx}
              x1={16}
              y1={y}
              x2={chartW - 16}
              y2={y}
              stroke="#E2E8F0"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
          );
        })}

        {items.map((item, idx) => {
          const slotW = (chartW - 32) / Math.max(1, items.length);
          const x = 16 + slotW * idx + (slotW - barW) / 2;
          const barH = Math.max(4, (item.value / maxVal) * plotH);
          const y = padTop + plotH - barH;
          const fill = item.color || pickBarColor(item.label, idx);
          const shortLabel =
            item.label.length > 11 ? `${item.label.slice(0, 10)}…` : item.label;

          return (
            <G key={`${item.label}-${idx}`}>
              <Rect x={x} y={y} width={barW} height={barH} rx={8} ry={8} fill={fill} />
              <SvgText
                x={x + barW / 2}
                y={y - 6}
                fontSize={11}
                fontWeight="700"
                fill="#0F172A"
                textAnchor="middle"
              >
                {item.value.toLocaleString('en-IN')}
              </SvgText>
              <SvgText
                x={x + barW / 2}
                y={height - 14}
                fontSize={10}
                fontWeight="600"
                fill="#475569"
                textAnchor="middle"
              >
                {shortLabel}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

export function ModernDonutChart({ data }: { data: ChartDatum[] }) {
  const positive = data.filter((d) => d.value > 0);
  const top = positive.slice(0, 7);
  const total = top.reduce((acc, d) => acc + d.value, 0);

  const size = 176;
  const strokeW = 28;
  const radius = (size - strokeW) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;

  return (
    <View className="flex-row flex-wrap items-center justify-center gap-5 py-1">
      <View className="items-center justify-center relative" style={{ width: size, height: size }}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#F1F5F9"
            strokeWidth={strokeW}
            fill="none"
          />
          {total > 0
            ? top.map((item, idx) => {
                const pct = item.value / total;
                const dash = pct * circumference;
                const offset = -cumulative * circumference;
                cumulative += pct;
                const color = item.color || CHART_PALETTE[idx % CHART_PALETTE.length];
                return (
                  <Circle
                    key={`${item.label}-${idx}`}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={color}
                    strokeWidth={strokeW}
                    strokeDasharray={`${Math.max(1, dash - 2)} ${circumference}`}
                    strokeDashoffset={offset}
                    strokeLinecap="butt"
                    fill="none"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  />
                );
              })
            : null}
        </Svg>
        <View className="absolute items-center justify-center">
          <Text className="text-[10px] font-medium text-slate-500">Total</Text>
          <Text className="text-lg font-bold text-slate-900">
            {total.toLocaleString('en-IN')}
          </Text>
        </View>
      </View>

      <View className="flex-1 min-w-[180px] gap-2">
        {top.map((item, idx) => {
          const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0.0';
          const dotColor = item.color || CHART_PALETTE[idx % CHART_PALETTE.length];
          return (
            <View key={`${item.label}-leg-${idx}`} className="flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-2 flex-1">
                <View
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: dotColor }}
                />
                <Text className="text-xs font-medium text-slate-700 flex-1" numberOfLines={1}>
                  {item.label}
                </Text>
              </View>
              <Text className="text-xs font-bold text-slate-900">
                {item.value.toLocaleString('en-IN')} ({pct}%)
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export function extractChartData(rows: Array<Record<string, unknown>>): ChartDatum[] {
  if (!rows.length) return [];

  const labelCandidates = [
    'status_name',
    'project_type_name',
    'name',
    'label',
    'project_type',
    'project_share',
    'sectorname',
    'sector_name',
    'districtName',
    'districtname',
    'district_name',
    'departmentName',
    'departmentname',
    'department_name',
    'form_name',
    'type',
    'category',
  ];
  const valueCandidates = [
    'total',
    'count',
    'total_projects',
    'total_employment',
    'Approved',
    'approved',
    'total_applications',
    'proposed_investment',
    'amount',
    'value',
    'emp_count',
    'total_emp',
  ];

  const keys = Object.keys(rows[0]);
  const labelKey =
    labelCandidates.find((k) => keys.includes(k)) ||
    keys.find((k) => typeof rows[0][k] === 'string') ||
    keys[0];
  const valueKey =
    valueCandidates.find((k) => keys.includes(k)) ||
    keys.find((k) => typeof rows[0][k] === 'number' && !k.toLowerCase().includes('id')) ||
    keys[1] ||
    keys[0];

  const hasDistrictAndState =
    keys.includes('district') &&
    keys.includes('state') &&
    !valueCandidates.some((k) => keys.includes(k));

  return rows
    .map((r, idx) => ({
      label: String(r[labelKey] ?? `Item ${idx + 1}`),
      value: hasDistrictAndState
        ? (Number(r.district ?? 0) || 0) + (Number(r.state ?? 0) || 0)
        : Number(r[valueKey] ?? 0) || 0,
    }))
    .filter((d) => d.label !== 'undefined');
}

export function ChartOrTableCard({
  title,
  subtitle,
  rows,
  chartType = 'bar',
  emptyText = 'No Data to Display',
}: {
  title: string;
  subtitle?: string;
  rows: Array<Record<string, unknown>>;
  chartType?: 'bar' | 'donut';
  emptyText?: string;
}) {
  const [mode, setMode] = useState<'graph' | 'table'>('graph');
  const [expandedOpen, setExpandedOpen] = useState(false);

  const chartData = useMemo(() => extractChartData(rows), [rows]);

  const columns: Array<DataColumn<Record<string, unknown>>> = useMemo(() => {
    if (!rows.length) return [];
    return Object.keys(rows[0])
      .filter((k) => k !== 'id')
      .slice(0, 5)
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
  }, [rows]);

  const toggleControl = (
    <View className="flex-row items-center gap-1.5">
      {rows.length > 0 && mode === 'graph' ? (
        <Pressable
          accessibilityLabel={`Expand ${title}`}
          onPress={() => setExpandedOpen(true)}
          className="h-7 w-7 rounded-lg border border-slate-200 bg-white items-center justify-center"
        >
          <Maximize2 size={13} color={colors.text} />
        </Pressable>
      ) : null}
      <View className="flex-row rounded-xl bg-slate-100 p-0.5 border border-slate-200">
        <Pressable
          onPress={() => setMode('graph')}
          className={`flex-row items-center gap-1 rounded-lg px-2.5 py-1 ${
            mode === 'graph' ? 'bg-white shadow-sm' : ''
          }`}
        >
          {chartType === 'donut' ? (
            <PieIcon size={12} color={mode === 'graph' ? colors.primary.DEFAULT : colors.mutedText} />
          ) : (
            <BarChart3 size={12} color={mode === 'graph' ? colors.primary.DEFAULT : colors.mutedText} />
          )}
          <Text
            className={`text-[11px] font-semibold ${
              mode === 'graph' ? 'text-primary' : 'text-slate-600'
            }`}
          >
            Graph
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setMode('table')}
          className={`flex-row items-center gap-1 rounded-lg px-2.5 py-1 ${
            mode === 'table' ? 'bg-white shadow-sm' : ''
          }`}
        >
          <Table2 size={12} color={mode === 'table' ? colors.primary.DEFAULT : colors.mutedText} />
          <Text
            className={`text-[11px] font-semibold ${
              mode === 'table' ? 'text-primary' : 'text-slate-600'
            }`}
          >
            Table
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <Card
      title={title}
      subtitle={subtitle || (rows.length ? `${rows.length} item(s)` : undefined)}
      rightAction={toggleControl}
      className="flex-1 min-w-[300px]"
    >
      {rows.length === 0 || (mode === 'graph' && chartData.every((d) => d.value === 0)) ? (
        <View className="py-8 items-center justify-center">
          <BarChart3 size={24} color={colors.mutedText} />
          <Text className="mt-2 text-xs text-slate-500">{emptyText}</Text>
        </View>
      ) : mode === 'graph' ? (
        chartType === 'donut' ? (
          <ModernDonutChart data={chartData} />
        ) : (
          <ModernBarChart data={chartData} />
        )
      ) : (
        <DataTable
          data={rows}
          columns={columns}
          keyExtractor={(_, idx) => `${title}-${idx}`}
        />
      )}

      <AppModal
        visible={expandedOpen}
        title={title}
        onClose={() => setExpandedOpen(false)}
        footer={
          <Button
            title="Close"
            variant="outline"
            size="sm"
            onPress={() => setExpandedOpen(false)}
          />
        }
      >
        {chartType === 'donut' ? (
          <ModernDonutChart data={chartData} />
        ) : (
          <ModernBarChart data={chartData} height={280} maxItems={20} />
        )}
      </AppModal>
    </Card>
  );
}
