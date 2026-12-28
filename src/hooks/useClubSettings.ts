import { useState, useCallback, type FormEvent } from 'react';
import { INITIAL_CLUB_SETTINGS, type ClubSettingsData } from '../data/mockData';

export interface UseClubSettingsResult {
  readonly settings: ClubSettingsData;
  readonly updateField: <K extends keyof ClubSettingsData>(
    key: K,
    value: ClubSettingsData[K]
  ) => void;
  readonly savedMessage: string | null;
  readonly handleSave: (event: FormEvent<HTMLFormElement>) => void;
}

export function useClubSettings(): UseClubSettingsResult {
  const [settings, setSettings] = useState<ClubSettingsData>(INITIAL_CLUB_SETTINGS);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const updateField = useCallback(
    <K extends keyof ClubSettingsData>(key: K, value: ClubSettingsData[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
      setSavedMessage(null);
    },
    []
  );

  const handleSave = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavedMessage('Club preferences saved.');
  }, []);

  return {
    settings,
    updateField,
    savedMessage,
    handleSave,
  };
}
