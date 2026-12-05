import {
  defaultAc,
  memberAc,
  ownerAc,
} from 'better-auth/plugins/organization/access';

export const organizationAccess = {
  creatorRole: 'owner',
  roles: {
    owner: ownerAc,
    admin: defaultAc.newRole({
      member: ['create', 'update', 'delete'],
      invitation: ['create', 'cancel'],
      team: ['create', 'update', 'delete'],
    }),
    member: memberAc,
  },
};
