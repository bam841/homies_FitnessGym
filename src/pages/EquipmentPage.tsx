import React, { useCallback } from 'react';
import { EQUIPMENT_ZONES, type EquipmentZone } from '../data/mockData';
import { useSearchFilter } from '../hooks/useSearchFilter';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { EquipmentCard } from '../components/EquipmentCard';

export interface EquipmentPageProps {
  readonly className?: string;
}

export const EquipmentPage: React.FC<EquipmentPageProps> = ({ className = '' }) => {
  const getZoneText = useCallback(
    (zone: EquipmentZone) => `${zone.name} ${zone.statusLabel} ${zone.notes}`,
    []
  );
  const { query, setQuery, filtered: zones } = useSearchFilter(EQUIPMENT_ZONES, getZoneText);

  return (
    <DashboardLayout
      searchPlaceholder="Search machines, zones, or maintenance logs..."
      searchAriaLabel="Search equipment"
      searchValue={query}
      onSearchChange={setQuery}
    >
      <div className={`flex flex-col gap-gutter-lg ${className}`.trim()}>
        <PanelHeader
          title="Equipment & Floor Status"
          subtitle="24 of 25 commercial machines active (96% uptime across strength and cardio zones)."
        />

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {zones.map((zone) => (
            <EquipmentCard key={zone.id} zone={zone} />
          ))}
        </section>

        {zones.length === 0 ? (
          <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant py-gutter-lg text-center">
            No equipment zones match your search query.
          </p>
        ) : null}
      </div>
    </DashboardLayout>
  );
};

export default EquipmentPage;
