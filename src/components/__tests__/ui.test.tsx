import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import * as RN from 'react-native';
import {
  Button,
  Card,
  Checkbox,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  PasswordInput,
  RadioGroup,
  SearchInput,
  StatusBadge,
  type DataColumn,
} from '../ui';

describe('UI Component Library', () => {
  it('renders Button and handles press events', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(<Button title="Approve" onPress={onPress} />);
    await fireEvent.press(getByText('Approve'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('disables Button when loading', async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(<Button title="Saving" loading onPress={onPress} />);
    await fireEvent.press(getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders Input, PasswordInput, and SearchInput', async () => {
    const onSearchChange = jest.fn();
    const { getByPlaceholderText, getByText } = await render(
      <>
        <Input label="Officer Name" placeholder="Enter name" error="Required" />
        <PasswordInput label="Password" placeholder="Enter password" />
        <SearchInput value="ABC" onChangeText={onSearchChange} placeholder="Search..." />
      </>
    );

    expect(getByText('Officer Name')).toBeTruthy();
    expect(getByText('Required')).toBeTruthy();
    expect(getByPlaceholderText('Enter password')).toBeTruthy();
    expect(getByPlaceholderText('Search...')).toBeTruthy();
  });

  it('toggles Checkbox and selects RadioGroup option', async () => {
    const onCheck = jest.fn();
    const onRadio = jest.fn();
    const { getByText } = await render(
      <>
        <Checkbox label="Accept SLA" checked={false} onChange={onCheck} />
        <RadioGroup
          label="Role"
          value="officer"
          options={[
            { label: 'Officer', value: 'officer' },
            { label: 'Admin', value: 'admin' },
          ]}
          onChange={onRadio}
        />
      </>
    );

    await fireEvent.press(getByText('Accept SLA'));
    expect(onCheck).toHaveBeenCalledWith(true);

    await fireEvent.press(getByText('Admin'));
    expect(onRadio).toHaveBeenCalledWith('admin');
  });

  it('renders Card, StatusBadge, EmptyState, ErrorState, and Pagination', async () => {
    const onRetry = jest.fn();
    const onPageChange = jest.fn();
    const { getByText, getByLabelText } = await render(
      <>
        <Card title="Application Summary">
          <StatusBadge label="Approved" variant="success" />
        </Card>
        <EmptyState title="No items" description="Nothing to show" />
        <ErrorState message="Server error" onRetry={onRetry} />
        <Pagination page={1} totalPages={3} onPageChange={onPageChange} />
      </>
    );

    expect(getByText('Application Summary')).toBeTruthy();
    expect(getByText('Approved')).toBeTruthy();
    expect(getByText('No items')).toBeTruthy();

    await fireEvent.press(getByText('Retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByLabelText('Next page'));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('renders DataTable as table on desktop and cards on mobile', async () => {
    const columns: Array<DataColumn<{ id: string; name: string }>> = [
      { key: 'name', header: 'Module' },
    ];
    const rows = [{ id: '1', name: 'Scrutiny' }];

    jest.spyOn(RN, 'useWindowDimensions').mockReturnValue({
      width: 1280,
      height: 800,
      scale: 1,
      fontScale: 1,
    });
    const desktop = await render(
      <DataTable data={rows} columns={columns} keyExtractor={(r) => r.id} />
    );
    expect(desktop.getByText('Module')).toBeTruthy();
    expect(desktop.getByText('Scrutiny')).toBeTruthy();

    jest.spyOn(RN, 'useWindowDimensions').mockReturnValue({
      width: 375,
      height: 812,
      scale: 2,
      fontScale: 1,
    });
    const mobile = await render(
      <DataTable data={rows} columns={columns} keyExtractor={(r) => r.id} />
    );
    expect(mobile.getByText('Module')).toBeTruthy();
    expect(mobile.getByText('Scrutiny')).toBeTruthy();
  });
});
