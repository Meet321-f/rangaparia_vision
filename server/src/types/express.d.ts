declare global {
  namespace Express {
    interface Request {
      id: string;
      user?: {
        id: string;
        email?: string;
        app_metadata?: Record<string, unknown>;
      };
      /** Bearer token that has been verified by requireAuth. */
      accessToken?: string;
      /** Informational only. Authorization decisions must use requireAdmin. */
      userRole?: string;
      /** Set to true only by requireAdmin after check_is_admin() succeeds. */
      isAdmin?: boolean;
    }
  }
}

export {};
