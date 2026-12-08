'use client';

import { useMemo } from 'react';

import { useIntl } from 'react-intl';

import Link from 'next/link';

import { Person as ProfileIcon } from '@mui/icons-material';
import { Box, Button, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';

import { PrintActions } from '@/domains/admission/components/PrintActions';
import { resolveTransportMode, useTransportModeText } from '@/domains/admission/components/TransportMode';
import studentMessages from '@/domains/students/messages';
import { admissionStatusMessage, formatBirthDate, formatDateTime } from '@/domains/students/utils';
import { VanChip } from '@/domains/van/components/VanChip';

import { DataNotFound } from '@/components/DataNotFound';
import InfoTooltip from '@/components/DataTable/InfoTooltipColumn/Tooltip';
import { DetailItem } from '@/components/DetailItem';
import { DetailTooltipWrapper } from '@/components/DetailTooltipWrapper';
import { PhoneVerifiedBadge } from '@/components/PhoneVerifiedBadge';
import { DetailSkeleton } from '@/components/Skeleton/DetailSkeleton';

import { KEYS } from '@/providers/constants/key';
import { useAdmissionsControllerFindOne } from '@/providers/service/admissions/admissions';

import { FormattedMessage, useFormattedMessage } from '@/theme/FormattedMessage';

import { useEntityDetailHandler } from '@/hooks/useEntityDetailHandler';

import { routes } from '@/router/routes';

import messages from './messages';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'VERIFIED':
      return 'success';
    case 'REJECTED':
      return 'error';
    case 'DUPLICATE_MERGED':
      return 'warning';
    default:
      return 'default';
  }
};

const cardStyle = {
  borderRadius: 3,
  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
};

export function AdmissionDetail({ admissionId }: { admissionId: string }) {
  const {
    data: { data: admissionDetail } = {},
    isLoading,
    isFetching,
    error,
  } = useAdmissionsControllerFindOne(admissionId, undefined, {
    query: { queryKey: [KEYS.ADMISSION_DETAIL, admissionId] },
  });

  const studentFields: { value?: React.ReactNode; label: keyof typeof messages }[] = useMemo(() => {
    return [
      {
        label: 'grNumberLabel',
        value: admissionDetail?.student?.grNumber,
      },
      {
        label: 'nameLabel',
        value: admissionDetail?.student?.name,
      },
      {
        label: 'fatherNameLabel',
        value: admissionDetail?.student?.fatherName,
      },
      {
        label: 'phoneLabel',
        value: admissionDetail?.student?.phone ? (
          <>
            <span dir="ltr">{admissionDetail.student.phone}</span>{' '}
            <PhoneVerifiedBadge verifiedAt={admissionDetail.student.phoneVerifiedAt} />
          </>
        ) : undefined,
      },
      {
        label: 'alternatePhoneLabel',
        value: admissionDetail?.student?.alternatePhone,
      },
      {
        label: 'dateOfBirthLabel',
        value: admissionDetail?.student?.dateOfBirth ? formatBirthDate(admissionDetail.student.dateOfBirth) : undefined,
      },
      {
        label: 'genderLabel',
        value: admissionDetail?.student?.gender ? (
          <FormattedMessage
            {...(admissionDetail.student.gender === 'FEMALE' ? studentMessages.female : studentMessages.male)}
          />
        ) : undefined,
      },
      {
        label: 'addressLabel',
        value: admissionDetail?.student?.address,
      },
      {
        label: 'identityNumberLabel',
        value: admissionDetail?.student?.identityNumber,
      },
    ];
  }, [admissionDetail?.student]);

  const admissionFields: { value?: string | number; label: keyof typeof messages }[] = useMemo(() => {
    return [
      {
        label: 'idLabel',
        value: admissionDetail?.id,
      },
      {
        label: 'branchLabel',
        value: admissionDetail?.branch?.name,
      },
      {
        label: 'areaLabel',
        value: admissionDetail?.area?.name,
      },
      {
        label: 'sessionLabel',
        value: admissionDetail?.session?.name,
      },
      {
        label: 'classLevelLabel',
        value: admissionDetail?.classLevel?.name,
      },
    ];
  }, [admissionDetail]);

  const intl = useIntl();
  const transportModeText = useTransportModeText();

  const additionalFields: { value?: string | number | boolean; label: keyof typeof messages; isBoolean?: boolean }[] =
    useMemo(() => {
      return [
        {
          label: 'schoolNameLabel',
          value: admissionDetail?.schoolName,
        },
        {
          label: 'schoolClassLabel',
          value: admissionDetail?.schoolClass,
        },
        {
          label: 'lastYearClassLabel',
          value: admissionDetail?.lastYearClass,
        },
        {
          label: 'transportModeLabel',
          value: transportModeText(resolveTransportMode(admissionDetail), admissionDetail?.pickupPersonName),
        },
        {
          label: 'isMarriedLabel',
          value: admissionDetail?.isMarried,
          isBoolean: true,
        },
        {
          label: 'isWorkingLabel',
          value: admissionDetail?.isWorking,
          isBoolean: true,
        },
        {
          label: 'isFinalizedLabel',
          value: admissionDetail?.isFinalized,
          isBoolean: true,
        },
        {
          label: 'isFeePaidLabel',
          value: admissionDetail?.isFeePaid,
          isBoolean: true,
        },
        // Marked by an admin in the portal, or by a staff user at the staff app fee desk
        ...(admissionDetail?.isFeePaid && (admissionDetail.feePaidByStaffUser || admissionDetail.feePaidByAdmin)
          ? [
              {
                label: 'feePaidByLabel' as const,
                value: admissionDetail.feePaidByStaffUser
                  ? intl.formatMessage(messages.feePaidByStaffApp, {
                      name: admissionDetail.feePaidByStaffUser.name,
                      staffId: admissionDetail.feePaidByStaffUser.staffId,
                      date: formatDateTime(admissionDetail.feePaidAt),
                    })
                  : intl.formatMessage(messages.feePaidByAdmin, {
                      name: admissionDetail.feePaidByAdmin?.name ?? '',
                      date: formatDateTime(admissionDetail.feePaidAt),
                    }),
              },
            ]
          : []),
      ];
    }, [admissionDetail, intl, transportModeText]);

  const formattedMessages = {
    failToFetch: useFormattedMessage(messages.failToFetch),
    notFound: useFormattedMessage(messages.notFound),
    successUpdate: useFormattedMessage(messages.successUpdate),
    errorUpdate: useFormattedMessage(messages.errorUpdate),
    yes: useFormattedMessage(messages.yes),
    no: useFormattedMessage(messages.no),
  };

  useEntityDetailHandler({
    data: admissionDetail,
    isLoading: isLoading || isFetching,
    notFoundMessage: formattedMessages.failToFetch,
    isEnabled: true,
    // @ts-expect-error error type is unknown
    error: error?.statusCode,
  });

  if (isLoading) return <DetailSkeleton />;

  if (!admissionDetail) {
    return <DataNotFound notFoundMessage={formattedMessages.notFound} />;
  }

  return (
    <Stack spacing={2.5}>
      {/* Status Card */}
      <Card sx={cardStyle}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <DetailTooltipWrapper>
            <InfoTooltip createdAt={admissionDetail?.createdAt} updatedAt={admissionDetail?.updatedAt} />
          </DetailTooltipWrapper>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 6, lg: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                <FormattedMessage {...messages.statusLabel} />
              </Typography>
              <Chip
                label={<FormattedMessage {...admissionStatusMessage(admissionDetail.status)} />}
                color={getStatusColor(admissionDetail?.status)}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6, lg: 9 }}>
              <Stack direction="row" spacing={1} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                {admissionDetail?.student?.id && (
                  <Button
                    variant="outlined"
                    size="small"
                    component={Link}
                    href={routes.students.profile(admissionDetail.student.id)}
                    startIcon={<ProfileIcon />}
                  >
                    <FormattedMessage {...messages.studentProfile} />
                  </Button>
                )}
                <PrintActions admission={admissionDetail} />
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Student Information */}
      <Box>
        <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 600 }}>
          <FormattedMessage {...messages.studentInfoLabel} />
        </Typography>
        <Card sx={cardStyle}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Grid container spacing={2}>
              {studentFields.map((field, idx) => (
                <DetailItem
                  key={`student-${idx}`}
                  label={<FormattedMessage {...messages?.[field.label]} />}
                  value={field.value}
                />
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Box>

      {/* Admission Information */}
      <Box>
        <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 600 }}>
          <FormattedMessage {...messages.admissionInfoLabel} />
        </Typography>
        <Card sx={cardStyle}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Grid container spacing={2}>
              {admissionFields.map((field, idx) => (
                <DetailItem
                  key={`admission-${idx}`}
                  label={<FormattedMessage {...messages?.[field.label]} />}
                  value={field.value}
                />
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Box>

      {/* Additional Information */}
      <Box>
        <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 600 }}>
          <FormattedMessage {...messages.additionalInfoLabel} />
        </Typography>
        <Card sx={cardStyle}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Grid container spacing={2}>
              {additionalFields.map((field, idx) => (
                <DetailItem
                  key={`additional-${idx}`}
                  label={<FormattedMessage {...messages?.[field.label]} />}
                  value={field.isBoolean ? (field.value ? formattedMessages.yes : formattedMessages.no) : field.value}
                />
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Box>

      {/* Van Information */}
      <Box>
        <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 600 }}>
          <FormattedMessage {...messages.vanInfoLabel} />
        </Typography>
        <Card sx={cardStyle}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                  <FormattedMessage {...messages.vanLabel} />
                </Typography>
                <VanChip
                  areaId={admissionDetail?.area?.id}
                  branchId={admissionDetail?.branch?.id}
                  gender={admissionDetail?.student?.gender}
                  classLevelName={admissionDetail?.classLevel?.group}
                  hasVan={admissionDetail?.area?.hasVan}
                  hasBoysVan={admissionDetail?.area?.hasBoysVan}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </Stack>
  );
}
