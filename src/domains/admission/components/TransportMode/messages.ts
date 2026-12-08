/*
 * TransportMode Messages
 *
 * This contains all the text for how a student gets to class.
 */
import { defineMessages } from 'react-intl';

const scope = 'app.domains.admission.components.TransportMode';

export default defineMessages({
  VAN: {
    id: `${scope}.VAN`,
    defaultMessage: 'Van',
  },
  SELF: {
    id: `${scope}.SELF`,
    defaultMessage: 'Comes on own',
  },
  PARENT_PICKUP: {
    id: `${scope}.PARENT_PICKUP`,
    defaultMessage: 'Parent pickup',
  },
  notAsked: {
    id: `${scope}.notAsked`,
    defaultMessage: 'Not asked',
  },
  collectedBy: {
    id: `${scope}.collectedBy`,
    defaultMessage: 'Collected by {name}',
  },
  vanNotForTiflan: {
    id: `${scope}.vanNotForTiflan`,
    defaultMessage: 'The van is not available for Tiflan classes',
  },
  selfNotForTiflan: {
    id: `${scope}.selfNotForTiflan`,
    defaultMessage: 'Tiflan children cannot come on their own: a parent or guardian drops and collects them',
  },
  noBoysVan: {
    id: `${scope}.noBoysVan`,
    defaultMessage: 'This area has no van for boys',
  },
  noGirlsVan: {
    id: `${scope}.noGirlsVan`,
    defaultMessage: 'This area has no van for girls',
  },
  pickupNotForNasiran: {
    id: `${scope}.pickupNotForNasiran`,
    defaultMessage: 'Parent pickup is not available for Nasiran classes',
  },
});
