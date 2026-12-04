import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { colors } from '../../theme/tokens';
import { useResponsive } from '../../utils/responsive';
import { Card } from './Card';
import { EmptyState } from './Feedback';

export interface DataColumn<T> {
  key: string;
  header: string;
  flex?: number;
  render?: (row: T) => React.ReactNode;
}

export interface MobileDataCardProps<T> {
  row: T;
  columns: Array<DataColumn<T>>;
  onPress?: (row: T) => void;
}

export function MobileDataCard<T extends Record<string, unknown>>({
  row,
  columns,
  onPress,
}: MobileDataCardProps<T>) {
  const content = (
    <Card className="mb-3">
      <View className="gap-2">
        {columns.map((col) => (
          <View key={col.key} className="flex-row items-center justify-between gap-3">
            <Text className="font-medium text-xs text-muted">{col.header}</Text>
            <View className="items-end flex-1">
              {col.render ? (
                col.render(row)
              ) : (
                <Text className="font-medium text-sm text-ink text-right">
                  {String(row[col.key] ?? '—')}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </Card>
  );

  if (onPress) {
    return (
      <Pressable onPress={() => onPress(row)} className="active:opacity-90">
        {content}
      </Pressable>
    );
  }
  return content;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Array<DataColumn<T>>;
  keyExtractor: (row: T, index: number) => string;
  onRowPress?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  showHeadersWhenEmpty?: boolean;
}

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  keyExtractor,
  onRowPress,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no matching entries to display.',
  showHeadersWhenEmpty = false,
}: DataTableProps<T>) {
  const { isMobile } = useResponsive();

  if (data.length === 0 && (!showHeadersWhenEmpty || isMobile)) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  if (isMobile) {
    return (
      <View className="w-full">
        {data.map((row, index) => (
          <MobileDataCard
            key={keyExtractor(row, index)}
            row={row}
            columns={columns}
            onPress={onRowPress}
          />
        ))}
      </View>
    );
  }

  return (
    <View className="w-full rounded-lg border border-border bg-surface overflow-hidden">
      <View className="flex-row bg-surfaceAlt border-b border-border px-4 py-3">
        {columns.map((col) => (
          <View key={col.key} style={{ flex: col.flex ?? 1 }} className="pr-2">
            <Text className="font-semibold text-xs uppercase tracking-wider text-muted">
              {col.header}
            </Text>
          </View>
        ))}
      </View>

      {data.length === 0 ? (
        <View className="px-4 py-4 bg-surfaceAlt/60">
          <Text className="text-xs text-muted">{emptyTitle}</Text>
        </View>
      ) : (
        data.map((row, index) => {
        const rowBody = (
          <View
            className={[
              'flex-row items-center px-4 py-3.5',
              index < data.length - 1 ? 'border-b border-border/70' : '',
            ].join(' ')}
          >
            {columns.map((col) => (
              <View key={col.key} style={{ flex: col.flex ?? 1 }} className="pr-2">
                {col.render ? (
                  col.render(row)
                ) : (
                  <Text className="font-sans text-sm text-ink">{String(row[col.key] ?? '—')}</Text>
                )}
              </View>
            ))}
          </View>
        );

        if (onRowPress) {
          return (
            <Pressable
              key={keyExtractor(row, index)}
              onPress={() => onRowPress(row)}
              className="active:bg-surfaceAlt"
            >
              {rowBody}
            </Pressable>
          );
        }
        return <View key={keyExtractor(row, index)}>{rowBody}</View>;
      }))}
    </View>
  );
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <View className="flex-row items-center justify-between gap-3 py-3">
      <Text className="font-sans text-xs text-muted">
        Page {page} of {Math.max(totalPages, 1)}
      </Text>
      <View className="flex-row items-center gap-2">
        <Pressable
          accessibilityLabel="Previous page"
          disabled={!canPrev}
          onPress={() => canPrev && onPageChange(page - 1)}
          className={[
            'min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-border bg-surface px-2.5',
            !canPrev ? 'opacity-40' : '',
          ].join(' ')}
        >
          <ChevronLeft size={18} color={colors.text} />
        </Pressable>
        <Pressable
          accessibilityLabel="Next page"
          disabled={!canNext}
          onPress={() => canNext && onPageChange(page + 1)}
          className={[
            'min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-border bg-surface px-2.5',
            !canNext ? 'opacity-40' : '',
          ].join(' ')}
        >
          <ChevronRight size={18} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}
