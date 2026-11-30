import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useStaff, type StaffMember } from '@/contexts/StaffContext.tsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { formatInr } from '@/lib/format.ts'

const empty = (): StaffMember => ({
  id: `EMP${String(Date.now()).slice(-4)}`,
  name: '',
  role: 'Floor',
  phone: '',
  email: '',
  joined: new Date().toISOString().slice(0, 10),
  status: 'Active',
  salary: 18000,
  salaryStatus: 'Due',
  emergency: '',
  inAt: null,
  outAt: null,
  leaveDays: 0,
})

export function StaffPage() {
  useDocumentTitle('Staff')
  const { staff, save, remove, punch, markPaid } = useStaff()
  const [draft, setDraft] = useState<StaffMember | null>(null)
  const present = staff.filter((member) => member.inAt && !member.outAt).length
  const due = staff.filter((member) => member.salaryStatus === 'Due' && member.salary > 0).reduce((sum, member) => sum + member.salary, 0)

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Staff"
        description={`${present} on the floor now. Salary due ${formatInr(due)}. Records stay in this browser.`}
        actions={<Button type="button" variant="primary" onClick={() => setDraft(empty())}>Add staff</Button>}
      />
      <div className="grid gap-3">
        {staff.map((member) => (
          <article key={member.id} className="rounded-xl border border-line bg-cream p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-medium">{member.name}</h2>
                <p className="text-xs text-muted">{member.id} · {member.role} · {member.status}</p>
                <p className="mt-1 text-xs text-muted">{member.phone} · joined {member.joined}</p>
              </div>
              <p className="text-sm tabular-nums">{member.salary > 0 ? formatInr(member.salary) : 'Owner'} · {member.salaryStatus}</p>
            </div>
            <p className="mt-2 text-xs text-muted">Today {member.inAt ?? '—'} to {member.outAt ?? '—'} · leave days {member.leaveDays}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" onClick={() => punch(member.id)}>{member.inAt && !member.outAt ? 'Check out' : 'Check in'}</Button>
              <Button type="button" onClick={() => markPaid(member.id)}>Toggle pay</Button>
              <Button type="button" onClick={() => setDraft(member)}>Edit</Button>
              <Button type="button" onClick={() => remove(member.id)}>Remove</Button>
            </div>
          </article>
        ))}
      </div>
      {draft ? (
        <form
          className="grid gap-3 rounded-xl border border-line bg-cream p-4 sm:grid-cols-2"
          onSubmit={(event) => { event.preventDefault(); if (!draft.name.trim()) return; save(draft); setDraft(null) }}
        >
          <Field label="Name" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
          <Field label="Role" value={draft.role} onChange={(role) => setDraft({ ...draft, role })} />
          <Field label="Phone" value={draft.phone} onChange={(phone) => setDraft({ ...draft, phone })} />
          <Field label="Email" value={draft.email} onChange={(email) => setDraft({ ...draft, email })} />
          <Field label="Joined" value={draft.joined} onChange={(joined) => setDraft({ ...draft, joined })} />
          <label className="text-xs text-muted">Salary
            <Input className="mt-1" type="number" min={0} value={draft.salary} onChange={(event) => setDraft({ ...draft, salary: Number(event.target.value) })} />
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" variant="primary">Save</Button>
            <Button type="button" onClick={() => setDraft(null)}>Close</Button>
          </div>
        </form>
      ) : null}
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-xs text-muted">{label}
      <Input className="mt-1" value={value} onChange={(event) => onChange(event.target.value)} required={label === 'Name'} />
    </label>
  )
}
