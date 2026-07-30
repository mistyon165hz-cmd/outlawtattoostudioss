import {
  PORTAL_MODULES,
  accessFull,
  accessViewOnly,
  emptyAccess,
  emptyPermissions,
  setModuleAccess,
  type ModuleAccess,
  type PermissionMap,
  type PortalModuleKey,
} from '../../lib/permissions';
import { Button } from './Button';

type Props = {
  value: PermissionMap;
  onChange: (next: PermissionMap) => void;
  title?: string;
  hint?: string;
};

function CapToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer flex-col items-center gap-1 text-[10px] uppercase tracking-wider text-dim">
      <span>{label}</span>
      <input
        type="checkbox"
        className="h-4 w-4 accent-[var(--blood-bright,#ef4444)]"
        checked={checked}
        onChange={onChange}
      />
    </label>
  );
}

export function PermissionMatrix({ value, onChange, title = 'Portal Permissions', hint }: Props) {
  const setCap = (key: PortalModuleKey, cap: keyof ModuleAccess, on: boolean) => {
    onChange(setModuleAccess(value, key, { [cap]: on }));
  };

  const setRow = (key: PortalModuleKey, level: ModuleAccess) => {
    onChange({ ...value, [key]: { ...level } });
  };

  return (
    <div className="rounded-xl border border-edge p-4">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-smoke">{title}</p>
        <div className="flex flex-wrap gap-1.5">
          <Button type="button" size="sm" variant="secondary" onClick={() => onChange(emptyPermissions(true))}>
            Full access
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              const next = emptyPermissions(false);
              for (const m of PORTAL_MODULES) next[m.key] = accessViewOnly();
              onChange(next);
            }}
          >
            View all
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => onChange(emptyPermissions(false))}>
            Clear
          </Button>
        </div>
      </div>
      <p className="mb-3 text-xs text-dim">
        {hint ||
          'Choose what this role or user can see, edit, and add in each module. Turning off View clears Edit and Add.'}
      </p>

      <div className="mb-2 hidden grid-cols-[1fr_repeat(3,2.5rem)] items-center gap-2 px-3 text-[10px] uppercase tracking-wider text-dim sm:grid">
        <span>Module</span>
        <span className="text-center">View</span>
        <span className="text-center">Edit</span>
        <span className="text-center">Add</span>
      </div>

      <div className="space-y-2">
        {PORTAL_MODULES.map((m) => {
          const a = value[m.key] ?? emptyAccess(false);
          return (
            <div
              key={m.key}
              className="grid grid-cols-1 items-center gap-2 rounded-lg border border-edge bg-ink/30 px-3 py-2 sm:grid-cols-[1fr_repeat(3,2.5rem)]"
            >
              <div className="flex items-center justify-between gap-2 sm:block">
                <span className="text-sm text-smoke">{m.label}</span>
                <div className="flex gap-1 sm:hidden">
                  <button
                    type="button"
                    className="rounded border border-edge px-2 py-0.5 text-[10px] text-dim hover:text-smoke"
                    onClick={() => setRow(m.key, accessFull())}
                  >
                    Full
                  </button>
                  <button
                    type="button"
                    className="rounded border border-edge px-2 py-0.5 text-[10px] text-dim hover:text-smoke"
                    onClick={() => setRow(m.key, accessViewOnly())}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    className="rounded border border-edge px-2 py-0.5 text-[10px] text-dim hover:text-smoke"
                    onClick={() => setRow(m.key, emptyAccess(false))}
                  >
                    Off
                  </button>
                </div>
              </div>
              <div className="flex justify-around sm:contents">
                <CapToggle label="View" checked={a.view} onChange={() => setCap(m.key, 'view', !a.view)} />
                <CapToggle label="Edit" checked={a.edit} onChange={() => setCap(m.key, 'edit', !a.edit)} />
                <CapToggle label="Add" checked={a.add} onChange={() => setCap(m.key, 'add', !a.add)} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
