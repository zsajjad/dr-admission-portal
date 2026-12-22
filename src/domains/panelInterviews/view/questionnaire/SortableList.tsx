'use client';

import { ReactNode, useEffect, useState } from 'react';

import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  sortableKeyboardCoordinates,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useIntl } from 'react-intl';

import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import { Box, IconButton, Stack, Tooltip } from '@mui/material';

import messages from './messages';

interface SortableListProps<T extends { id: string }> {
  items: T[];
  /** Reordering is off (the questions are locked); the tooltip says why */
  lockedReason?: string;
  /** Busy saving: the buttons wait */
  busy?: boolean;
  /** A short name for each row, for the buttons' labels */
  nameOf: (item: T) => string;
  onReorder: (ids: string[]) => void;
  children: (item: T, index: number) => ReactNode;
  /** Dimmed rows (inactive) */
  isDimmed?: (item: T) => boolean;
}

/** A list that can be reordered by dragging the handle (mouse, touch or keyboard) or with the up and down buttons */
export function SortableList<T extends { id: string }>({
  items,
  lockedReason,
  busy,
  nameOf,
  onReorder,
  children,
  isDimmed,
}: SortableListProps<T>) {
  // Shown in the new order straight away; the server's answer replaces it.
  const [order, setOrder] = useState(() => items.map((i) => i.id));
  useEffect(() => setOrder(items.map((i) => i.id)), [items]);
  const byId = new Map(items.map((i) => [i.id, i]));
  const rows = order.map((id) => byId.get(id)).filter((x): x is T => !!x);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const locked = !!lockedReason;

  const move = (from: number, to: number) => {
    if (locked || busy || to < 0 || to >= order.length || from === to) return;
    const next = arrayMove(order, from, to);
    setOrder(next);
    onReorder(next);
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    move(order.indexOf(String(active.id)), order.indexOf(String(over.id)));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={order} strategy={verticalListSortingStrategy} disabled={locked || busy}>
        <Stack component="ol" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {rows.map((item, index) => (
            <SortableRow
              key={item.id}
              id={item.id}
              name={nameOf(item)}
              first={index === 0}
              last={index === rows.length - 1}
              lockedReason={lockedReason}
              busy={busy}
              dimmed={isDimmed?.(item)}
              onUp={() => move(index, index - 1)}
              onDown={() => move(index, index + 1)}
            >
              {children(item, index)}
            </SortableRow>
          ))}
        </Stack>
      </SortableContext>
    </DndContext>
  );
}

function SortableRow({
  id,
  name,
  first,
  last,
  lockedReason,
  busy,
  dimmed,
  onUp,
  onDown,
  children,
}: {
  id: string;
  name: string;
  first: boolean;
  last: boolean;
  lockedReason?: string;
  busy?: boolean;
  dimmed?: boolean;
  onUp: () => void;
  onDown: () => void;
  children: ReactNode;
}) {
  const intl = useIntl();
  const locked = !!lockedReason;
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled: locked || busy,
  });

  const button = (label: string, disabled: boolean, onClick: () => void, icon: ReactNode) => (
    <Tooltip title={locked ? lockedReason : label}>
      {/* A span keeps the tooltip on a disabled button */}
      <span>
        <IconButton size="small" aria-label={label} disabled={disabled} onClick={onClick}>
          {icon}
        </IconButton>
      </span>
    </Tooltip>
  );

  return (
    <Box
      component="li"
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr)',
        gap: 1,
        alignItems: 'start',
        p: 1.25,
        borderRadius: 2.5,
        border: 1,
        borderColor: isDragging ? 'primary.main' : 'divider',
        bgcolor: 'background.paper',
        boxShadow: isDragging ? 6 : 0,
        position: 'relative',
        zIndex: isDragging ? 2 : 'auto',
        opacity: dimmed ? 0.62 : 1,
      }}
    >
      <Stack alignItems="center" spacing={0}>
        <Tooltip title={locked ? lockedReason : intl.formatMessage(messages.dragHandle, { name })}>
          <span>
            <IconButton
              size="small"
              ref={setActivatorNodeRef}
              aria-label={intl.formatMessage(messages.dragHandle, { name })}
              disabled={locked || busy}
              sx={{ cursor: locked ? 'not-allowed' : 'grab', touchAction: 'none' }}
              {...attributes}
              {...listeners}
            >
              <DragIndicatorRoundedIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        {button(
          intl.formatMessage(messages.moveUp, { name }),
          locked || !!busy || first,
          onUp,
          <ArrowUpwardRoundedIcon fontSize="small" />,
        )}
        {button(
          intl.formatMessage(messages.moveDown, { name }),
          locked || !!busy || last,
          onDown,
          <ArrowDownwardRoundedIcon fontSize="small" />,
        )}
      </Stack>
      <Box sx={{ minWidth: 0 }}>{children}</Box>
    </Box>
  );
}
