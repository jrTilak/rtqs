export type TemplateValues = {
  'quiz-invitation': {
    appName: string;
    scope: string;
    title: string;
    loginUrl: string;
    invitationUrl: string;
  };
  'magic-link': { appName: string; url: string };
  'organization-invitation': {
    appName: string;
    organizationName: string;
    url: string;
  };
};
