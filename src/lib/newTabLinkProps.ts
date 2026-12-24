// Links that open in a new tab. "noopener" stops the new page from controlling this one
// through window.opener; "noreferrer" also hides which page the visitor came from.
export const NEW_TAB_LINK_PROPS = { target: "_blank", rel: "noopener noreferrer" } as const;
