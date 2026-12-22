'use client';

import { VerificationView } from '@/domains/verification/view';

import { RequirePermission } from '@/components/RequirePermission';

import { Permission } from '@/providers/service/app.schemas';

export default function VerificationPage() {
  return (
    <RequirePermission anyOf={[Permission.admissionsverify]}>
      <VerificationView />
    </RequirePermission>
  );
}
