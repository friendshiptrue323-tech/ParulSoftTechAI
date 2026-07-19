'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'dart', label: 'Dart' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'sql', label: 'SQL' },
  { value: '', label: 'Auto-detect' },
];

const SAMPLE_CODE = `function getUserData(userId) {
  const query = "SELECT * FROM users WHERE id = " + userId;
  const result = db.execute(query);
  
  const userData = result[0];
  return {
    name: userData.name,
    email: userData.email,
    password: userData.password_hash,
    ssn: userData.social_security
  };
}

function processUsers(users) {
  for (var i = 0; i < users.length; i++) {
    fetch('/api/update/' + users[i].id, {
      method: 'POST',
      body: JSON.stringify(users[i])
    })
  }
}`;

interface CodeInputProps {
  onSubmit: (code: string, language: string) => void;
  loading: boolean;
  title: string;
  description: string;
  submitLabel?: string;
  inputMode?: 'code' | 'text';
  inputLabel?: string;
  placeholder?: string;
}

export function CodeInput({
  onSubmit,
  loading,
  title,
  description,
  submitLabel = 'Analyze',
  inputMode = 'code',
  inputLabel,
  placeholder,
}: CodeInputProps) {
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().length < 5) return;
    onSubmit(input, language);
  };

  const loadSample = () => setInput(SAMPLE_CODE);

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {inputMode === 'code' && (
          <div className="flex items-center justify-between gap-4">
            <Select
              label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              options={LANGUAGES}
              className="max-w-[200px]"
            />
            <Button type="button" variant="ghost" size="sm" onClick={loadSample} className="mt-6">
              Load Sample
            </Button>
          </div>
        )}

        <Textarea
          label={inputLabel || (inputMode === 'code' ? 'Paste your code' : 'Enter your description')}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder || (inputMode === 'code' ? '// Paste code here...' : 'Describe what you want to build...')}
          className={inputMode === 'code' ? 'min-h-[300px] font-mono text-sm' : 'min-h-[120px]'}
          required
        />

        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {input.length.toLocaleString()} characters
            {input.length > 50000 && <span className="text-danger ml-2">(exceeds 50k limit)</span>}
          </span>
          <Button type="submit" disabled={loading || input.trim().length < 5}>
            {loading ? <><Spinner className="h-4 w-4 mr-1" /> Analyzing...</> : `${submitLabel} →`}
          </Button>
        </div>
      </form>
    </Card>
  );
}
