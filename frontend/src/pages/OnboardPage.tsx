import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BotanicalDecoration, type BotanicalVariant } from '@/components/brand/BotanicalDecoration.tsx'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useWorkspace, type Workspace } from '@/contexts/WorkspaceContext.tsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'

const steps = ['Café', 'Hours and tax', 'Floor']
const scenes: BotanicalVariant[] = ['storefront', 'machine', 'seating']

export function OnboardPage() {
  useDocumentTitle('Add café')
  const { workspace, save } = useWorkspace()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<Workspace>(workspace)

  function patch(partial: Partial<Workspace>) {
    setDraft((current) => ({ ...current, ...partial }))
  }

  return (
    <div className="mx-auto min-w-0 max-w-xl space-y-5">
      <BotanicalDecoration variant={scenes[step]} className="opacity-90" />
      <PageHeader title="Add café" description={`Step ${step + 1} of ${steps.length}. ${steps[step]}.`} />
      <div className="flex gap-2">
        {steps.map((label, index) => (
          <div key={label} className={`h-1 flex-1 rounded-full ${index <= step ? 'bg-clay' : 'bg-line'}`} />
        ))}
      </div>
      {step === 0 ? (
        <div className="grid gap-3">
          <Field label="Café name" value={draft.name} onChange={(name) => patch({ name })} />
          <Field label="Owner" value={draft.owner} onChange={(owner) => patch({ owner })} />
          <Field label="Phone" value={draft.phone} onChange={(phone) => patch({ phone })} />
          <Field label="Email" value={draft.email} onChange={(email) => patch({ email })} />
          <Field label="Address" value={draft.address} onChange={(address) => patch({ address })} />
          <Field label="Type" value={draft.type} onChange={(type) => patch({ type })} />
        </div>
      ) : null}
      {step === 1 ? (
        <div className="grid gap-3">
          <Field label="Hours" value={draft.hours} onChange={(hours) => patch({ hours })} />
          <label className="text-xs text-muted">Tax rate
            <Input className="mt-1" type="number" min={0} max={0.28} step={0.01} value={draft.taxRate} onChange={(event) => patch({ taxRate: Number(event.target.value) })} />
          </label>
          <p className="text-xs text-muted">Currency stays INR. The menu and past orders stay the sample files.</p>
        </div>
      ) : null}
      {step === 2 ? (
        <div className="grid gap-3">
          <label className="text-xs text-muted">Tables, besides the counter
            <Input className="mt-1" type="number" min={1} max={4} value={draft.tables} onChange={(event) => patch({ tables: Math.min(4, Math.max(1, Number(event.target.value))) })} />
          </label>
          <p className="text-xs text-muted">This floor holds four tables and one counter. Staff and inventory can be set later.</p>
        </div>
      ) : null}
      <div className="flex gap-2">
        {step > 0 ? <Button type="button" onClick={() => setStep((current) => current - 1)}>Back</Button> : null}
        {step < steps.length - 1 ? <Button type="button" variant="primary" onClick={() => setStep((current) => current + 1)}>Continue</Button> : (
          <Button type="button" variant="primary" onClick={() => { save(draft); navigate('/') }}>Create workspace</Button>
        )}
        <Button type="button" onClick={() => { save(draft); navigate('/') }}>Save and leave</Button>
      </div>
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-xs text-muted">{label}
      <Input className="mt-1" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}
