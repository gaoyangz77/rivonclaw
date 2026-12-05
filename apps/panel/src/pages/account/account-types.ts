/**
 * Runtime types matching the RootStore.allSurfaces view.
 * These are plain objects (not MST snapshots), so we mirror the view shape directly.
 */

export interface Surface {
  id: string;
  name: string;
  allowedToolIds: string[];
  userId: string;
}
