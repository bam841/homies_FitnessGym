import React, { useState } from 'react';
import { useClubSettings } from '../hooks/useClubSettings';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';

export interface SettingsPageProps {
  readonly className?: string;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ className = '' }) => {
  const { settings, updateField, savedMessage, handleSave } = useClubSettings();
  const [searchQuery, setSearchQuery] = useState<string>('');

  return (
    <DashboardLayout
      searchPlaceholder="Search club preferences or thresholds..."
      searchAriaLabel="Search settings"
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className={`flex flex-col gap-gutter-lg ${className}`.trim()}>
        <PanelHeader
          title="Club Settings"
          subtitle="Configure currency, operating hours, and low-stock alert thresholds."
        />

        <form
          onSubmit={handleSave}
          className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="setting-club"
              className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
            >
              Gymnasium Name
            </label>
            <input
              id="setting-club"
              type="text"
              value={settings.clubName}
              onChange={(event) => updateField('clubName', event.target.value)}
              className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface focus:border-primary dark:focus:border-primary focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="setting-currency"
              className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
            >
              Default Currency
            </label>
            <input
              id="setting-currency"
              type="text"
              value={settings.currency}
              onChange={(event) => updateField('currency', event.target.value)}
              className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface focus:border-primary dark:focus:border-primary focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="setting-hours"
              className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
            >
              Operating Hours
            </label>
            <input
              id="setting-hours"
              type="text"
              value={settings.operatingHours}
              onChange={(event) => updateField('operatingHours', event.target.value)}
              className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface focus:border-primary dark:focus:border-primary focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="setting-threshold"
              className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
            >
              Low-Stock Alert Threshold
            </label>
            <input
              id="setting-threshold"
              type="number"
              min={1}
              value={settings.lowStockThreshold}
              onChange={(event) =>
                updateField('lowStockThreshold', Number(event.target.value) || 0)
              }
              className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums focus:border-primary dark:focus:border-primary focus:ring-0"
            />
          </div>

          <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant dark:border-outline-variant">
            {savedMessage ? (
              <p className="font-body text-body-sm text-primary dark:text-primary">
                {savedMessage}
              </p>
            ) : null}
            <button
              type="submit"
              className="ml-auto inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md px-gutter-lg py-gutter-sm rounded hover:bg-on-primary-container dark:hover:bg-on-primary-container transition-colors duration-state-change"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
