/*
 * PhoneVerifiedBadge Messages
 *
 * This contains all the text for the PhoneVerifiedBadge component.
 */
import { defineMessages } from 'react-intl';

const scope = 'app.components.PhoneVerifiedBadge';

export default defineMessages({
  verifiedOn: {
    id: `${scope}.verifiedOn`,
    defaultMessage: 'Phone verified {date}',
  },
  verifiedHint: {
    id: `${scope}.verifiedHint`,
    defaultMessage: 'A parent proved they hold this number on {date} (family sign-in on the website)',
  },
});
