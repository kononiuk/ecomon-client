'use client';

import { useState, type FormEvent } from 'react';
import { useStoreCredentials } from '@/hooks/useCredentials';
import { Button, Input, Card } from '@/components/ui';

interface CredentialsFormProps {
  onSuccess?: () => void;
}

export function CredentialsForm({ onSuccess }: CredentialsFormProps) {
  const [accessKey, setAccessKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [label, setLabel] = useState('');
  const [showKeys, setShowKeys] = useState(false);

  const mutation = useStoreCredentials();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate(
      { accessKey, secretKey, label },
      {
        onSuccess: () => {
          setAccessKey('');
          setSecretKey('');
          setLabel('');
          onSuccess?.();
        },
      },
    );
  }

  return (
    <Card title="EcoFlow API Credentials" className="max-w-lg">
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        Enter your EcoFlow API credentials to connect your devices. These are encrypted and stored securely.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Access Key"
          type={showKeys ? 'text' : 'password'}
          placeholder="Your EcoFlow access key"
          value={accessKey}
          onChange={(e) => setAccessKey(e.target.value)}
          required
        />
        <Input
          label="Secret Key"
          type={showKeys ? 'text' : 'password'}
          placeholder="Your EcoFlow secret key"
          value={secretKey}
          onChange={(e) => setSecretKey(e.target.value)}
          required
        />
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="show-keys"
            checked={showKeys}
            onChange={(e) => setShowKeys(e.target.checked)}
            className="rounded border-gray-300"
          />
          <label htmlFor="show-keys" className="text-sm text-gray-600 dark:text-gray-400">
            Show keys
          </label>
        </div>
        <Input
          label="Label"
          type="text"
          placeholder="e.g., My EcoFlow Account"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          required
        />
        <Button type="submit" isLoading={mutation.isPending} className="w-full">
          Save Credentials
        </Button>
      </form>
    </Card>
  );
}
