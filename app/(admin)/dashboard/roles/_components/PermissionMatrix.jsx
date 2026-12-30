"use client";

import { Checkbox } from "@/app/components/ui/checkbox";
import { normalizePermissions, permissionKey } from "@/lib/admin-access";
import { Fragment } from "react";

/**
 * Grid of areas × actions. `value` is a list of permission keys.
 * Turning on Create/Edit/Delete also turns on View; turning View off clears
 * the whole row (you can't change what you can't see).
 * Leave out onChange (or pass readOnly) to just show the permissions.
 */
export default function PermissionMatrix({ catalogue, value = [], onChange, readOnly = false }) {
  const { actions = [], areas = [] } = catalogue || {};
  const editable = Boolean(onChange) && !readOnly;
  const selected = new Set(value);

  const set = (keys) => onChange?.(normalizePermissions(keys, areas));
  const toggle = (area, action, on) => {
    const key = permissionKey(area.key, action);
    let next = on ? [...value, key] : value.filter((k) => k !== key);
    if (!on && action === "view") next = next.filter((k) => !k.startsWith(`${area.key}.`));
    set(next);
  };
  const rowKeys = (area) => area.actions.map((a) => permissionKey(area.key, a));
  const rowFull = (area) => rowKeys(area).every((k) => selected.has(k));
  const setRow = (area, on) =>
    set(on ? [...value, ...rowKeys(area)] : value.filter((k) => !k.startsWith(`${area.key}.`)));

  const groups = [...new Set(areas.map((a) => a.group))];

  return (
    <div className="relative overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="sticky top-0 z-10 bg-muted text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 text-left font-medium">Area</th>
            {actions.map((a) => (
              <th key={a.key} className="w-16 px-2 py-2 text-center font-medium">{a.label}</th>
            ))}
            <th className="w-16 px-2 py-2 text-center font-medium">All</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <Fragment key={group}>
              <tr className="border-t bg-muted/30">
                <td colSpan={actions.length + 2} className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {group}
                </td>
              </tr>
              {areas
                .filter((a) => a.group === group)
                .map((area) => (
                  <tr key={area.key} className="border-t">
                    <td className="px-3 py-2">
                      <span className="block font-medium">{area.label}</span>
                      {area.description && (
                        <span className="block text-xs text-muted-foreground">{area.description}</span>
                      )}
                    </td>
                    {actions.map((action) => (
                      <td key={action.key} className="px-2 py-2 text-center">
                        {area.actions.includes(action.key) ? (
                          <Checkbox
                            checked={selected.has(permissionKey(area.key, action.key))}
                            disabled={!editable}
                            onCheckedChange={(v) => toggle(area, action.key, v === true)}
                            aria-label={`${action.label} ${area.label}`}
                          />
                        ) : (
                          <span className="text-muted-foreground/40" aria-hidden>—</span>
                        )}
                      </td>
                    ))}
                    <td className="px-2 py-2 text-center">
                      <Checkbox
                        checked={rowFull(area)}
                        disabled={!editable}
                        onCheckedChange={(v) => setRow(area, v === true)}
                        aria-label={`All permissions for ${area.label}`}
                      />
                    </td>
                  </tr>
                ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
