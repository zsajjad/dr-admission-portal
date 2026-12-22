'use client';

import { useEffect, useState } from 'react';

import { useIntl } from 'react-intl';

import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { Box, ButtonBase, Dialog, DialogContent, DialogTitle, IconButton, Stack, Typography } from '@mui/material';

import service from '../../../services/index';
import messages from '../messages';
import { showDateTime } from '../utils';

export interface SheetPhoto {
  id: string;
  /** Relative to the API base; needs the admin headers */
  url: string;
  takenAt: string;
  staffName: string;
  position?: 'A' | 'B' | 'C' | null;
}

/** Fetches a photo with the admin's headers (it is not a public link) and gives an object URL. */
function usePhotoUrl(url: string): string | undefined {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    const ctrl = new AbortController();
    let made: string | undefined;
    service<Response>({ url, method: 'GET', responseType: 'blob', signal: ctrl.signal })
      .then((res) => res.blob())
      .then((blob) => {
        made = URL.createObjectURL(blob);
        setSrc(made);
      })
      .catch(() => undefined);
    return () => {
      ctrl.abort();
      if (made) URL.revokeObjectURL(made);
    };
  }, [url]);
  return src;
}

function Thumb({ photo, n, onOpen }: { photo: SheetPhoto; n: number; onOpen: (src: string) => void }) {
  const intl = useIntl();
  const src = usePhotoUrl(photo.url);
  const alt = intl.formatMessage(messages.sheetPhotoAlt, { n });
  return (
    <Box component="li" sx={{ listStyle: 'none' }}>
      <ButtonBase
        onClick={() => src && onOpen(src)}
        disabled={!src}
        aria-label={intl.formatMessage(messages.sheetPhotoOpen, { n })}
        sx={{ borderRadius: 1.5, border: 1, borderColor: 'stroke', overflow: 'hidden', display: 'block' }}
      >
        {src ? (
          <Box
            component="img"
            src={src}
            alt={alt}
            sx={{ width: 84, height: 112, objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <Box sx={{ width: 84, height: 112, bgcolor: 'action.hover' }} />
        )}
      </ButtonBase>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', maxWidth: 84 }} noWrap>
        {showDateTime(photo.takenAt)}
      </Typography>
    </Box>
  );
}

/** The group's sheet photos as thumbnails; a click opens one full size */
export function SheetPhotos({ photos }: { photos?: SheetPhoto[] }) {
  const intl = useIntl();
  const [open, setOpen] = useState<string | null>(null);
  if (!photos?.length) {
    return (
      <Typography variant="caption" color="text.secondary">
        {intl.formatMessage(messages.sheetPhotosNone)}
      </Typography>
    );
  }
  const by = Array.from(new Set(photos.map((p) => p.staffName).filter(Boolean))).join(', ');
  return (
    <Stack spacing={0.5}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {intl.formatMessage(messages.sheetPhotos, { n: photos.length })}
      </Typography>
      <Box component="ul" sx={{ m: 0, p: 0, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {photos.map((p, i) => (
          <Thumb key={p.id} photo={p} n={i + 1} onOpen={setOpen} />
        ))}
      </Box>
      {by && (
        <Typography variant="caption" color="text.secondary">
          {intl.formatMessage(messages.sheetPhotosBy, { name: by })}
        </Typography>
      )}
      <Dialog open={!!open} onClose={() => setOpen(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ pr: 6 }}>
          {intl.formatMessage(messages.sheetPhotosTitle)}
          <IconButton
            aria-label={intl.formatMessage(messages.close)}
            onClick={() => setOpen(null)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {open && (
            <Box
              component="img"
              src={open}
              alt={intl.formatMessage(messages.sheetPhotosTitle)}
              sx={{ width: '100%', height: 'auto', display: 'block' }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Stack>
  );
}
